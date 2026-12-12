# Driveway clearance geometry

The post at `/posts/driveway-clearance/` explains the model in its "how it works" section: a rigid car, the tire circles, the run-out past the measured points, the bisection, and the vertex-exact gap. This ADR records the conventions and invariants in `static/js/driveway-geometry.js` that the post does not state.

- **Frames and signs.** World x runs from the street toward the garage, and y is height. The underside polyline is in the car's frame: x runs forward from the trailing axle, and y is the height above level ground. `'nose-in'` puts the front bumper toward the garage, and `'tail-in'` puts the rear bumper there. A slope reading is a board laid along the driveway: its length in inches and the angle a level reads on it. The angle is positive downhill, walking from the street toward the garage.
- **Tire contact.** A tire's centre above x is the highest point a circle of the tire's radius can reach while it rests on the ground. The tire touches either a segment's interior, with the centre R along the segment's normal, or a vertex, with the centre on a circle round that vertex.
- **Why bisection finds the leading wheel.** The leading wheel sits one wheelbase from the trailing wheel, with both on the ground. Across the search range, the distance from the leading centre to the trailing centre grows with x, so bisection converges.
- **Vertical underside segments.** A segment that is vertical in the world spans no ground. Only its lower end can be closest to the ground.
- **Travel range.** `travelRange` gives the trailing-axle positions that take the car from fully on the street to fully past the last measured point. Both wheels must stay on the run-out at each end of that range. `validateCar` rejects a car that is too long for that.

## Old calculator

`static/js/driveway.js` drives the older page at `/posts/driveway-calculator/`. It models one slope, a circular transition, and a flat road. In its frame, positive x is on the flat road and negative x is down the slope. The transition is an arc of a circle whose centre is below the road, and it spans the origin: for a 13° hill and a 100 in radius, it runs from x = −11.1 to x = 11.4.

- **One helper gives the ends of the arc.** With hill angle a and radius R, the arc meets the flat road at x = R·tan(a/2) and the hill at x = −R·tan(a/2)·cos(a). Road height, wheel slope, and the drawing all read these from `curve()`. They used to work them out separately, and the wheel slope had the two ends in the wrong order.
- **The road height uses the upper root.** A vertical line crosses the circle twice, and the road is the top of the circle.
- **The slope on the arc is asin((rightX − x) / R)**, where `rightX` is also the x of the circle's centre. It runs from a at the hill end to 0 at the flat end.
- **Known approximation.** `carBodyHeight()` spreads the axle line evenly between the two tire contact points, not between the wheel centres. On a slope the wheel centres sit slightly downhill of the contacts, so this error only makes the clearance read slightly low, and the page can report a scrape that does not happen. `/posts/driveway-clearance/` does not have this error.
- **Clearance is sampled.** `calculate()` checks 51 points along the wheelbase, up to 4 inches apart. It can miss a scrape of up to about a tenth of an inch between two of them.
