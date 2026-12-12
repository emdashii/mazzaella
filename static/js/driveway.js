class DrivewayCalculator {
	constructor() {
		this.canvas = null;
		this.ctx = null;
		this.scale = 4;
		this.offsetX = 400;
		this.offsetY = 200;
		this.wheelRadius = 10;
		this.baseScale = 4;
		this.baseOffsetX = 400;
		this.baseOffsetY = 200;
	}

	init() {
		this.canvas = document.getElementById('drivewayCanvas');
		this.ctx = this.canvas.getContext('2d');
		this.setupCanvas();
		this.setupEventListeners();
		this.calculate();
		this.draw();
	}

	setupCanvas() {
		if (!this.canvas) return;

		this.resizeCanvas();

		window.addEventListener('resize', () => this.resizeCanvas());
	}

	resizeCanvas() {
		if (!this.canvas) return;

		const container = this.canvas.parentElement;
		const isMobile = window.innerWidth <= 768;

		const containerWidth = container.clientWidth;
		const maxHeight = isMobile ? 300 : 400;

		this.canvas.width = containerWidth;
		this.canvas.height = maxHeight;

		if (isMobile) {
			this.scale = Math.min(this.baseScale * 0.6, containerWidth / 200);
			this.offsetX = containerWidth * 0.7;
			this.offsetY = maxHeight * 0.6;
		} else {
			this.scale = this.baseScale;
			this.offsetX = Math.min(this.baseOffsetX, containerWidth * 0.5);
			this.offsetY = this.baseOffsetY;
		}

		if (this.ctx) {
			this.draw();
		}
	}

	setupEventListeners() {
		const inputs = ['wheelbase', 'clearance', 'angle', 'radius'];
		inputs.forEach(id => {
			const element = document.getElementById(id);
			if (element) {
				element.addEventListener('input', () => {
					this.calculate();
					this.draw();
				});
			}
		});

		const positionSlider = document.getElementById('carPosition');
		if (positionSlider) {
			positionSlider.addEventListener('input', e => {
				document.getElementById('positionValue').textContent = e.target.value;
				this.draw();
			});
		}
	}

	getValues() {
		return {
			wheelbase: parseFloat(document.getElementById('wheelbase')?.value || 108),
			clearance: parseFloat(document.getElementById('clearance')?.value || 10),
			angle: parseFloat(document.getElementById('angle')?.value || 13),
			radius: parseFloat(document.getElementById('radius')?.value || 0),
			carPosition: parseFloat(document.getElementById('carPosition')?.value || 20),
		};
	}

	angleToSlope(theta, degOrRad) {
		if (degOrRad === 'deg') {
			return Math.tan((theta * Math.PI) / 180);
		} else {
			return Math.tan(theta);
		}
	}
	circle(theta, r, x, y) {
		if (theta === 0) {
			return { x: x, y: y };
		}
		if (y === null) {
			const t2 = theta * theta;
			const r2 = r * r;
			const discriminant = t2 * (r2 * t2 - r2 + 2 * r * theta * x - t2 * x * x);
			if (discriminant < 0) {
				return { x: x, y: 0 };
			}
			const y1 = (-Math.sqrt(discriminant) - r * t2) / t2;
			return { x: x, y: y1 };
		}
		if (x === null) {
			const t4 = theta * theta * theta * theta;
			const discriminant = -t4 * y * (2 * r + y);
			if (discriminant < 0) {
				return { x: 0, y: y };
			}
			const x1 = (r * theta - Math.sqrt(discriminant)) / (theta * theta);
			const x2 = (r * theta + Math.sqrt(discriminant)) / (theta * theta);
			return { x: x1 > x2 ? x1 : x2, y: y };
		}
		return { x: x, y: y };
	}

	calculateHorizontalCircleEdge(radius, m) {
		if (m === 0) {
			console.log('m is 0');
			return null;
		}
		return radius / m;
	}

	findPerpendicularPoint(m, r, h, k) {

		const x_foot = (h + m * k) / (1 + m * m);
		const y_foot = (m * (h + m * k)) / (1 + m * m);

		const dx_to_foot = x_foot - h;
		const dy_to_foot = y_foot - k;

		const dist_to_foot = Math.sqrt(dx_to_foot * dx_to_foot + dy_to_foot * dy_to_foot);

		const unit_x = dx_to_foot / dist_to_foot;
		const unit_y = dy_to_foot / dist_to_foot;

		const x = h + r * unit_x;
		const y = k + r * unit_y;

		return { x: x, y: y };
	}
	calculatePerpendicularLine(originalPoint, originalSlope, newPoint) {
		const [x1, y1] = originalPoint;
		const [x2, y2] = newPoint;

		if (originalSlope === 0) {
			return {
				perpendicularSlope: Infinity,
				perpendicularYIntercept: null,
				perpendicularEquation: `x = ${x2}`,
				intersection: { x: x2, y: y2 },
			};
		}

		if (!isFinite(originalSlope)) {
			return {
				perpendicularSlope: 0,
				perpendicularYIntercept: y2,
				perpendicularEquation: `y = ${y2}`,
				intersection: { x: x1, y: y2 },
			};
		}

		const perpSlope = -1 / originalSlope;

		const perpYIntercept = y2 - perpSlope * x2;

		const origYIntercept = y1 - originalSlope * x1;

		const intersectionX = (perpYIntercept - origYIntercept) / (originalSlope - perpSlope);
		const intersectionY = originalSlope * intersectionX + origYIntercept;

		return {
			perpendicularSlope: perpSlope,
			perpendicularYIntercept: perpYIntercept,
			perpendicularEquation: `y = ${perpSlope}x + ${perpYIntercept}`,
			intersection: { x: intersectionX, y: intersectionY },
		};
	}

	groundHeight(x, angle, radius) {
		const angleRad = (angle * Math.PI) / 180;

		if (radius === 0) {
			if (x >= 0) {
				return 0;
			} else {
				return x * Math.tan(angleRad);
			}
		}

		const m = this.angleToSlope((180 - angle) / 2, 'deg');
		const m1 = Math.tan(angleRad);

		const h = radius / m;
		const k = -radius;

		const rightTangentX = h;

		const info = this.calculatePerpendicularLine([0, 0], m1, [h, k]);

		const leftTangentX = info.intersection.x;

		if (x >= rightTangentX) {
			return 0;
		} else if (x <= leftTangentX) {
			return x * Math.tan(angleRad);
		} else {
			const underSqrt = radius * radius - (x - h) * (x - h);
			if (underSqrt < 0) return x * Math.tan(angleRad);
			return k + Math.sqrt(underSqrt);
		}
	}
	getGroundSlope(x, angle, radius) {
		const angleRad = (angle * Math.PI) / 180;
		const m = this.angleToSlope((180 - angle) / 2, 'deg');

		if (radius === 0) {
			if (x < 0) {
				return angleRad;
			}
			return 0;
		} else {
			const centerX = radius / m;
			const centerY = -radius;

			const rightEdge = this.calculateHorizontalCircleEdge(radius, m);
			const leftEdge = this.calculatePerpendicularLine([centerX, centerY], Math.tan(angleRad), [0, 0]);

			if (x >= rightEdge) {
				return 0;
			} else if (x <= leftEdge.intersection.x) {
				return angleRad;
			} else {
				const y = this.circle(m, radius, x, null).y;
				const dx = x - centerX;
				const dy = y - centerY;
				if (Math.abs(dy) < 0.001) {
					return Math.PI / 2;
				}
				return Math.atan(-dx / dy);
			}
		}
	}

	getWheelCenter(x, angle, radius) {
		const groundY = this.groundHeight(x, angle, radius);
		const groundSlope = this.getGroundSlope(x, angle, radius);

		const perpAngle = groundSlope + Math.PI / 2;

		const wheelCenterX = x + this.wheelRadius * Math.cos(perpAngle);
		const wheelCenterY = groundY + this.wheelRadius * Math.sin(perpAngle);

		return { x: wheelCenterX, y: wheelCenterY };
	}

	getAxleHeight(x, angle, radius) {
		const wheelCenter = this.getWheelCenter(x, angle, radius);
		return wheelCenter.y;
	}

	carBodyHeight(x, carPosition, wheelbase, angle, radius, clearance) {
		const rearAxleX = carPosition;
		const frontAxleX = carPosition + wheelbase;

		if (x < rearAxleX || x > frontAxleX) {
			return null;
		}

		const rearWheelCenter = this.getWheelCenter(rearAxleX, angle, radius);
		const frontWheelCenter = this.getWheelCenter(frontAxleX, angle, radius);

		const progress = (x - rearAxleX) / wheelbase;
		const interpolatedX = rearWheelCenter.x + progress * (frontWheelCenter.x - rearWheelCenter.x);
		const interpolatedY = rearWheelCenter.y + progress * (frontWheelCenter.y - rearWheelCenter.y);

		return interpolatedY + clearance;
	}

	calculate() {
		const { wheelbase, clearance, angle, radius } = this.getValues();
		this.wheelRadius = clearance;

		const currentCarPosition = this.getValues().carPosition;
		const centerX = currentCarPosition + wheelbase / 2;
		const centerBodyY = this.carBodyHeight(centerX, currentCarPosition, wheelbase, angle, radius, clearance);
		const centerGroundY = this.groundHeight(centerX, angle, radius);

		const centerClearance = centerBodyY !== null ? centerBodyY - clearance - centerGroundY : 0;

		const numPoints = 50;
		let minClearanceAtCurrentPos = Infinity;

		for (let i = 0; i <= numPoints; i++) {
			const x = currentCarPosition + (i / numPoints) * wheelbase;
			const carBodyY = this.carBodyHeight(x, currentCarPosition, wheelbase, angle, radius, clearance);
			const groundY = this.groundHeight(x, angle, radius);

			if (carBodyY !== null) {
				const actualClearance = carBodyY - clearance - groundY;
				if (actualClearance < minClearanceAtCurrentPos) {
					minClearanceAtCurrentPos = actualClearance;
				}
			}
		}

		const willScrape = minClearanceAtCurrentPos < 0;

		let maxDistance = 'No limit';
		let foundScraping = false;

		for (let testPos = 20; testPos >= -150; testPos -= 2) {
			let minClearanceAtTestPos = Infinity;

			for (let i = 0; i <= numPoints; i++) {
				const x = testPos + (i / numPoints) * wheelbase;
				const carBodyY = this.carBodyHeight(x, testPos, wheelbase, angle, radius, clearance);
				const groundY = this.groundHeight(x, angle, radius);

				if (carBodyY !== null) {
					const actualClearance = carBodyY - clearance - groundY;
					if (actualClearance < minClearanceAtTestPos) {
						minClearanceAtTestPos = actualClearance;
					}
				}
			}

			if (minClearanceAtTestPos < 0) {
				maxDistance = Math.round(Math.abs(testPos + 2) * 10) / 10 + ' inches down driveway';
				foundScraping = true;
				break;
			}
		}

		this.updateResults(willScrape, centerClearance, maxDistance);
	}

	updateResults(willScrape, centerClearance, maxDistance) {
		const elements = {
			willScrape: document.getElementById('willScrape'),
			centerClearance: document.getElementById('centerClearance'),
			maxDistance: document.getElementById('maxDistance'),
		};

		if (elements.willScrape) {
			elements.willScrape.textContent = willScrape ? 'YES' : 'NO';
			elements.willScrape.style.color = willScrape ? '#AF3029' : '#536907';
		}

		if (elements.centerClearance) {
			elements.centerClearance.textContent = Math.round(centerClearance * 10) / 10 + ' inches';
		}

		if (elements.maxDistance) {
			elements.maxDistance.textContent = maxDistance;
		}
	}

	draw() {
		if (!this.ctx) return;

		const { wheelbase, clearance, angle, radius, carPosition } = this.getValues();

		this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

		this.drawGround(angle, radius);

		this.drawCar(carPosition, wheelbase, clearance, angle, radius);

		this.drawGrid();
	}

	drawGround(angle, radius) {
		this.ctx.strokeStyle = '#282726';
		this.ctx.lineWidth = 3;
		this.ctx.beginPath();

		const maxX = (this.canvas.width - this.offsetX) / this.scale;
		const minX = -this.offsetX / this.scale;

		for (let x = Math.max(-160, minX); x <= Math.min(maxX, 100); x += 1) {
			const y = this.groundHeight(x, angle, radius);
			const screenX = this.offsetX + x * this.scale;
			const screenY = this.offsetY - y * this.scale;

			if (x === Math.max(-160, minX)) {
				this.ctx.moveTo(screenX, screenY);
			} else {
				this.ctx.lineTo(screenX, screenY);
			}
		}

		this.ctx.stroke();

		if (radius > 0) {
			const angleRad = (angle * Math.PI) / 180;
			const m = this.angleToSlope((180 - angle) / 2, 'deg');

			const m1 = Math.tan(angleRad);

			const h = radius / m;
			const k = -radius;

			this.ctx.strokeStyle = '#878580';
			this.ctx.lineWidth = 1;
			this.ctx.setLineDash([3, 3]);
			this.ctx.beginPath();
			this.ctx.arc(
				this.offsetX + h * this.scale,
				this.offsetY - k * this.scale,
				radius * this.scale,
				0,
				2 * Math.PI,
			);
			this.ctx.stroke();
			this.ctx.setLineDash([]);

			this.ctx.fillStyle = '#AF3029';
			const tangentPoint1 = this.calculateHorizontalCircleEdge(radius, m);
			this.ctx.beginPath();
			this.ctx.arc(this.offsetX + tangentPoint1 * this.scale, this.offsetY, 3, 0, 2 * Math.PI);
			this.ctx.fill();

			const angleCircleEdge = this.calculatePerpendicularLine([0, 0], m1, [h, k]);

			this.ctx.beginPath();
			this.ctx.arc(
				this.offsetX + angleCircleEdge.intersection.x * this.scale,
				this.offsetY - angleCircleEdge.intersection.y * this.scale,
				3,
				0,
				2 * Math.PI,
			);
			this.ctx.fill();
		}

		this.ctx.fillStyle = '#71320D88';
		this.ctx.beginPath();
		const minFillX = Math.max(-160, minX);
		const maxFillX = Math.min(maxX, 100);

		for (let x = minFillX; x <= maxFillX; x += 2) {
			const y = this.groundHeight(x, angle, radius);
			const screenX = this.offsetX + x * this.scale;
			const screenY = this.offsetY - y * this.scale;

			if (x === minFillX) {
				this.ctx.moveTo(screenX, screenY);
			} else {
				this.ctx.lineTo(screenX, screenY);
			}
		}

		this.ctx.lineTo(this.offsetX + maxFillX * this.scale, this.canvas.height);
		this.ctx.lineTo(this.offsetX + minFillX * this.scale, this.canvas.height);
		this.ctx.closePath();
		this.ctx.fill();
	}

	drawCar(carPosition, wheelbase, clearance, angle, radius) {
		const rearAxleX = carPosition;
		const frontAxleX = carPosition + wheelbase;

		const rearWheelCenter = this.getWheelCenter(rearAxleX, angle, radius);
		const frontWheelCenter = this.getWheelCenter(frontAxleX, angle, radius);

		this.ctx.strokeStyle = '#282726';
		this.ctx.lineWidth = 2;

		this.ctx.beginPath();
		this.ctx.arc(
			this.offsetX + rearWheelCenter.x * this.scale,
			this.offsetY - rearWheelCenter.y * this.scale,
			this.wheelRadius * this.scale,
			0,
			2 * Math.PI,
		);
		this.ctx.stroke();

		this.ctx.beginPath();
		this.ctx.arc(
			this.offsetX + frontWheelCenter.x * this.scale,
			this.offsetY - frontWheelCenter.y * this.scale,
			this.wheelRadius * this.scale,
			0,
			2 * Math.PI,
		);
		this.ctx.stroke();

		this.ctx.strokeStyle = '#878580';
		this.ctx.lineWidth = 2;
		this.ctx.beginPath();
		this.ctx.moveTo(this.offsetX + rearWheelCenter.x * this.scale, this.offsetY - rearWheelCenter.y * this.scale);
		this.ctx.lineTo(this.offsetX + frontWheelCenter.x * this.scale, this.offsetY - frontWheelCenter.y * this.scale);
		this.ctx.stroke();

		this.ctx.strokeStyle = '#205EA6';
		this.ctx.lineWidth = 4;
		this.ctx.beginPath();
		this.ctx.moveTo(this.offsetX + rearWheelCenter.x * this.scale, this.offsetY - rearWheelCenter.y * this.scale);
		this.ctx.lineTo(this.offsetX + frontWheelCenter.x * this.scale, this.offsetY - frontWheelCenter.y * this.scale);
		this.ctx.stroke();

		this.ctx.strokeStyle = '#575653';
		this.ctx.lineWidth = 2;
		this.ctx.setLineDash([5, 5]);
		this.ctx.beginPath();

		for (let x = rearAxleX; x <= frontAxleX; x += 2) {
			const bodyY = this.carBodyHeight(x, carPosition, wheelbase, angle, radius, clearance);
			if (bodyY !== null) {
				const bottomY = bodyY - clearance;
				const screenX = this.offsetX + x * this.scale;
				const screenY = this.offsetY - bottomY * this.scale;

				if (x === rearAxleX) {
					this.ctx.moveTo(screenX, screenY);
				} else {
					this.ctx.lineTo(screenX, screenY);
				}
			}
		}
		this.ctx.stroke();
		this.ctx.setLineDash([]);

		for (let x = rearAxleX; x <= frontAxleX; x += 4) {
			const bodyY = this.carBodyHeight(x, carPosition, wheelbase, angle, radius, clearance);
			if (bodyY !== null) {
				const groundY = this.groundHeight(x, angle, radius);
				const bottomY = bodyY - clearance;
				const actualClearance = bottomY - groundY;

				if (actualClearance < 0) {
					this.ctx.fillStyle = '#AF3029';
					this.ctx.fillRect(
						this.offsetX + x * this.scale - 2,
						this.offsetY - bottomY * this.scale,
						4,
						Math.abs(actualClearance * this.scale),
					);
				}
			}
		}
	}

	drawGrid() {
		this.ctx.strokeStyle = '#DAD8CE';
		this.ctx.lineWidth = 1;

		const isMobile = window.innerWidth <= 768;
		const gridSpacing = isMobile ? 40 : 20;
		const verticalGridSpacing = isMobile ? 20 : 10;

		const maxX = (this.canvas.width - this.offsetX) / this.scale;
		const minX = -this.offsetX / this.scale;
		const maxY = this.offsetY / this.scale;
		const minY = -(this.canvas.height - this.offsetY) / this.scale;

		const startX = Math.floor(minX / gridSpacing) * gridSpacing;
		const endX = Math.ceil(maxX / gridSpacing) * gridSpacing;

		for (let x = startX; x <= endX; x += gridSpacing) {
			const screenX = this.offsetX + x * this.scale;
			if (screenX >= 0 && screenX <= this.canvas.width) {
				this.ctx.beginPath();
				this.ctx.moveTo(screenX, 0);
				this.ctx.lineTo(screenX, this.canvas.height);
				this.ctx.stroke();
			}
		}

		const startY = Math.floor(minY / verticalGridSpacing) * verticalGridSpacing;
		const endY = Math.ceil(maxY / verticalGridSpacing) * verticalGridSpacing;

		for (let y = startY; y <= endY; y += verticalGridSpacing) {
			const screenY = this.offsetY - y * this.scale;
			if (screenY >= 0 && screenY <= this.canvas.height) {
				this.ctx.beginPath();
				this.ctx.moveTo(0, screenY);
				this.ctx.lineTo(this.canvas.width, screenY);
				this.ctx.stroke();
			}
		}
	}
}

function initializeDrivewayCalculator() {
	const calculator = new DrivewayCalculator();
	calculator.init();
}

if (typeof module !== 'undefined' && module.exports) {
	module.exports = { DrivewayCalculator, initializeDrivewayCalculator };
}
