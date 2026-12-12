(function (root, factory) {
	const api = factory();
	if (typeof module !== 'undefined' && module.exports) module.exports = api;
	else root.DrivewayGeometry = api;
})(typeof self !== 'undefined' ? self : this, function () {
	'use strict';

	const RUN_OUT = 420;

	function buildGround(points) {
		if (points.length < 2) throw new Error('the driveway needs at least two points');
		const pts = points.map(p => ({ x: p.x, y: p.y })).sort((a, b) => a.x - b.x);
		for (let i = 1; i < pts.length; i++) {
			if (pts[i].x - pts[i - 1].x < 1e-6) throw new Error('two driveway points share the same distance');
		}
		const first = pts[0];
		const last = pts[pts.length - 1];
		const startSlope = (pts[1].y - first.y) / (pts[1].x - first.x);
		const endSlope = (last.y - pts[pts.length - 2].y) / (last.x - pts[pts.length - 2].x);
		pts.unshift({ x: first.x - RUN_OUT, y: first.y - startSlope * RUN_OUT });
		pts.push({ x: last.x + RUN_OUT, y: last.y + endSlope * RUN_OUT });
		return { pts, start: first.x, end: last.x, minX: pts[0].x, maxX: pts[pts.length - 1].x };
	}

	function segmentIndex(ground, x) {
		const p = ground.pts;
		let lo = 0;
		let hi = p.length - 2;
		if (x <= p[0].x) return 0;
		if (x >= p[hi + 1].x) return hi;
		while (lo < hi) {
			const mid = (lo + hi + 1) >> 1;
			if (p[mid].x <= x) lo = mid;
			else hi = mid - 1;
		}
		return lo;
	}

	function heightAt(ground, x) {
		const p = ground.pts;
		const i = segmentIndex(ground, x);
		const a = p[i];
		const b = p[i + 1];
		const t = (x - a.x) / (b.x - a.x);
		return a.y + t * (b.y - a.y);
	}

	function slopeAt(ground, x) {
		const p = ground.pts;
		const i = segmentIndex(ground, x);
		return (p[i + 1].y - p[i].y) / (p[i + 1].x - p[i].x);
	}

	function wheelCenterY(ground, x, r) {
		const p = ground.pts;
		let best = -Infinity;
		const iLo = segmentIndex(ground, x - r);
		const iHi = segmentIndex(ground, x + r);
		for (let i = iLo; i <= iHi; i++) {
			const a = p[i];
			const b = p[i + 1];
			const dx = b.x - a.x;
			const dy = b.y - a.y;
			const len = Math.hypot(dx, dy);
			const tx = dx / len;
			const ty = dy / len;
			const cx = x + r * ty;
			if (cx >= a.x && cx <= b.x) {
				const y = a.y + ((cx - a.x) / dx) * dy + r * tx;
				if (y > best) best = y;
			}
			for (const v of [a, b]) {
				const d = x - v.x;
				if (Math.abs(d) <= r) {
					const y = v.y + Math.sqrt(r * r - d * d);
					if (y > best) best = y;
				}
			}
		}
		return best;
	}

	function leadingWheel(ground, trailing, wheelbase, r) {
		let lo = trailing.x;
		let hi = trailing.x + wheelbase;
		for (let k = 0; k < 60; k++) {
			const mid = (lo + hi) / 2;
			const d = Math.hypot(mid - trailing.x, wheelCenterY(ground, mid, r) - trailing.y);
			if (d < wheelbase) lo = mid;
			else hi = mid;
		}
		const x = (lo + hi) / 2;
		return { x, y: wheelCenterY(ground, x, r) };
	}

	function underside(car, orientation) {
		const L = car.wheelbase;
		const front = { overhang: car.frontOverhang, height: car.frontHeight, name: 'front bumper' };
		const rear = { overhang: car.rearOverhang, height: car.rearHeight, name: 'rear bumper' };
		const [trail, lead] = orientation === 'nose-in' ? [rear, front] : [front, rear];
		return [
			{ x: -trail.overhang, y: trail.height, part: trail.name },
			{ x: 0, y: car.clearance, part: 'underbody' },
			{ x: L, y: car.clearance, part: lead.name },
			{ x: L + lead.overhang, y: lead.height, part: null },
		];
	}

	function segmentName(poly, i) {
		return i === 0 ? poly[0].part : i === 1 ? 'underbody' : poly[2].part;
	}

	function pose(ground, car, orientation, trailingX) {
		const r = car.tireDiameter / 2;
		const trailing = { x: trailingX, y: wheelCenterY(ground, trailingX, r) };
		const leading = leadingWheel(ground, trailing, car.wheelbase, r);
		const ux = (leading.x - trailing.x) / car.wheelbase;
		const uy = (leading.y - trailing.y) / car.wheelbase;
		const toWorld = (bx, by) => ({
			x: trailing.x + bx * ux - (by - r) * uy,
			y: trailing.y + bx * uy + (by - r) * ux,
		});

		const poly = underside(car, orientation);
		const world = poly.map(p => toWorld(p.x, p.y));
		let min = { clearance: Infinity };
		for (let i = 0; i < poly.length - 1; i++) {
			const m = segmentMin(ground, world[i], world[i + 1]);
			if (m.clearance < min.clearance) min = { ...m, part: segmentName(poly, i) };
		}
		const pitch = Math.atan2(uy, ux);
		return { trailing, leading, r, pitch, underside: world, toWorld, min };
	}

	function segmentMin(ground, a, b) {
		const lo = a.x <= b.x ? a : b;
		const hi = a.x <= b.x ? b : a;
		const gap = (x, y) => ({ clearance: y - heightAt(ground, x), x, y });
		if (hi.x - lo.x < 1e-9) return gap(lo.x, Math.min(lo.y, hi.y));
		let best = gap(lo.x, lo.y);
		const end = gap(hi.x, hi.y);
		if (end.clearance < best.clearance) best = end;
		const p = ground.pts;
		for (let k = segmentIndex(ground, lo.x) + 1; k < p.length && p[k].x < hi.x; k++) {
			if (p[k].x <= lo.x) continue;
			const y = lo.y + ((p[k].x - lo.x) / (hi.x - lo.x)) * (hi.y - lo.y);
			const c = { clearance: y - p[k].y, x: p[k].x, y };
			if (c.clearance < best.clearance) best = c;
		}
		return best;
	}

	function travelRange(ground, car, orientation) {
		const poly = underside(car, orientation);
		const back = -poly[0].x + car.tireDiameter / 2;
		const ahead = poly[3].x + car.tireDiameter / 2;
		return { from: ground.start - ahead - 6, to: ground.end + back + 6 };
	}

	function sweep(ground, car, orientation, step = 1) {
		const { from, to } = travelRange(ground, car, orientation);
		const samples = [];
		let worst = null;
		for (let x = from; x <= to + 1e-9; x += step) {
			const p = pose(ground, car, orientation, x);
			const s = { x, mid: (p.trailing.x + p.leading.x) / 2, clearance: p.min.clearance, part: p.min.part, at: p.min.x };
			samples.push(s);
			if (!worst || s.clearance < worst.clearance) worst = s;
		}
		return { orientation, from, to, samples, worst };
	}

	function validateCar(car) {
		const problems = [];
		const positive = ['wheelbase', 'tireDiameter'];
		const nonNegative = ['frontOverhang', 'rearOverhang', 'frontHeight', 'rearHeight', 'clearance'];
		for (const k of positive) if (!(car[k] > 0)) problems.push(k);
		for (const k of nonNegative) if (!(car[k] >= 0)) problems.push(k);
		if (car.wheelbase + Math.max(car.frontOverhang, car.rearOverhang) + car.tireDiameter / 2 + 6 > RUN_OUT) problems.push('length');
		return problems;
	}

	function analyze(points, car, step = 1) {
		const ground = buildGround(points);
		return {
			ground,
			'nose-in': sweep(ground, car, 'nose-in', step),
			'tail-in': sweep(ground, car, 'tail-in', step),
		};
	}

	function pointsFromSlopes(readings, start = { x: 0, y: 0 }) {
		const out = [{ x: start.x, y: start.y }];
		for (const { length, degrees } of readings) {
			const prev = out[out.length - 1];
			const a = (degrees * Math.PI) / 180;
			out.push({ x: prev.x + length * Math.cos(a), y: prev.y - length * Math.sin(a) });
		}
		return out;
	}

	function slopesFromPoints(points) {
		const out = [];
		for (let i = 1; i < points.length; i++) {
			const dx = points[i].x - points[i - 1].x;
			const dy = points[i].y - points[i - 1].y;
			out.push({ length: Math.hypot(dx, dy), degrees: (-Math.atan2(dy, dx) * 180) / Math.PI });
		}
		return out;
	}

	const HOME_DROPS = [3.5, 6, 5.25, 5.75, 5, 5.5, 6, 6, 5.5, 5, 4, 4, 3.75];
	const HOME_POINTS = [{ x: -48, y: -0.75 }, { x: -24, y: -0.75 }, { x: 0, y: 0 }];
	HOME_DROPS.forEach((d, i) => HOME_POINTS.push({ x: (i + 1) * 24, y: HOME_POINTS[HOME_POINTS.length - 1].y - d }));
	Object.freeze(HOME_POINTS.map(Object.freeze));

	const PRESETS = {
		sedan: { label: 'midsize sedan', wheelbase: 111, tireDiameter: 26, frontOverhang: 38, rearOverhang: 42, frontHeight: 6.5, rearHeight: 11, clearance: 5.5 },
		sports: { label: 'low sports car', wheelbase: 100, tireDiameter: 25, frontOverhang: 37, rearOverhang: 34, frontHeight: 4.5, rearHeight: 9, clearance: 4.5 },
		compact: { label: 'compact hatchback', wheelbase: 104, tireDiameter: 25, frontOverhang: 34, rearOverhang: 30, frontHeight: 6.5, rearHeight: 12, clearance: 5.5 },
		minivan: { label: 'minivan', wheelbase: 121, tireDiameter: 28, frontOverhang: 40, rearOverhang: 43, frontHeight: 7.5, rearHeight: 13, clearance: 6 },
		suv: { label: 'crossover / suv', wheelbase: 112, tireDiameter: 29, frontOverhang: 37, rearOverhang: 40, frontHeight: 9, rearHeight: 15, clearance: 8 },
		pickup: { label: 'full-size pickup', wheelbase: 145, tireDiameter: 32, frontOverhang: 38, rearOverhang: 52, frontHeight: 12, rearHeight: 20, clearance: 9.5 },
	};

	return {
		RUN_OUT,
		HOME_POINTS,
		PRESETS,
		buildGround,
		heightAt,
		slopeAt,
		wheelCenterY,
		underside,
		pose,
		travelRange,
		sweep,
		analyze,
		validateCar,
		pointsFromSlopes,
		slopesFromPoints,
	};
});
