class lot {
	constructor (x, y, type, property) {
		this.x = x;
		this.y = y;
		this.type = type;
		this.property = property;
	}
}
class city {
	constructor (seed, size) {
		this.__seed = seed;
		this.size = size;
		// City is square. city.lots is a 2d array of lots, which can be parks or buildings or etc In the rendering, there will be roads below everything, and buildings and sidewalks will be raised above that, hence the curb.
		this.lots = [];
	}
	generate () {
		for (let x = 0; x < this.size; x ++) {
			this.lots.push([]);
			for (let y = 0; y < this.size; y ++) {
				if (this.psuedoRandomValue() > 0.8) {
					let trees = [];
					for (let j = 0; j < 10; j ++) {
						trees.push([this.psuedoRandomValue(), this.psuedoRandomValue()]);
					}
					this.lots[x].push(new lot(x, y, "park", trees));
				} else if (this.psuedoRandomValue() > 0.8) {
					if (this.psuedoRandomValue() > 0.9) {
						this.lots[x].push(new lot(x, y, "building", this.psuedoRandomValue()));
					} else {
						this.lots[x].push(new lot(x, y, "building", this.psuedoRandomValue() / 4));
					}
				} else {
					this.lots[x].push(new lot(x, y, "empty", null));
				}
			}
		}
	}
	psuedoRandomValue () {
		this.__seed = 0 | this.__seed;
		let n = Math.sin(this.__seed++) * 10000;
		return n - Math.floor(n);
	}
}
