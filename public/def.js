sortindex = a => {
	for (let i = 0; i < a.length; i ++) {
		a[i] = [a[i], i];
	}
	a.sort((l, r) => {
		return l[0] < r[0] ? -1 : 1;
	});
	a.s = [];
	for (let j = 0; j < a.length; j ++) {
		a.s.push(a[j][1]);
		a[j] = a[j][0];
	}
	return a;
}

groupSort = (e, a) => {
	let p = sortindex(JSON.parse(JSON.stringify(e)));
	let aa = []
	for (let i = 0; i < p.s.length; i ++) {
		aa.push(a[p.s[i]]);
	}
	delete p.s;
	return [p, aa];
}

class node {
	constructor (x, y) {
		this.x = x;
		this.y = y;
	}
}

class edge {
	constructor (node0, node1) {
		this.nodes = [node0, node1];
	}
}

class building {
	constructor (height, x, y, width, depth, rotz, wood) {
		this.height = height;
		this.x      = x;
		this.y      = y;
		this.width  = width;
		this.depth  = depth;
		this.rotz   = rotz;
		this.wood   = wood || false;
	}
}
class tree {
	constructor (height, x, y, radius, rotz) {
		this.height = height;
		this.x      = x;
		this.y      = y;
		this.radius = radius;
		this.rotz   = rotz;
	}
}

class graph {
	constuctor (nodes, edges) {
		this.nodes = nodes;
		this.edges = edges;
	}
	merge (threshold) {
		let d = (x1, y1, x2, y2) => Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
		for (let i = 0; i < this.nodes.length; i ++) {
			for (let e = 0; e < this.nodes.length; e ++) {
				if (d(this.nodes[i].point1, this.nodes[i].point2, this.nodes[e].point1, this.nodes[e].point2) >= threshold) {
					let new_node = new node((this.nodes[i].x + this.nodes[e].x) / 2, (this.nodes[i].y + this.nodes[e].y) / 2);
					for (let q = 0; q < this.edges.length; q ++) {
						if ((this.edges[q].nodes[0] == this.nodes[i] && this.edges[q].nodes[1] == this.nodes[e]) || (this.edges[1] == this.nodes[i] && this.edges[q].nodes[0] == this.nodes[e])) {
							this.edges.splice(q, 1);
							q --;
						}
					}
					for (let q = 0; q < this.edges.length; q ++) {
						if (this.edges[q].nodes[0] == this.nodes[i] || this.edges[q].nodes[0] == this.nodes[e]) {
							this.edges[q].nodes[0] = new_node;
						}
						if (this.edges[q].nodes[1] == this.nodes[i] || this.edges[q].nodes[1] == this.nodes[e]) {
							this.edges[q].nodes[1] = new_node;
						}
					}
					this.nodes.push(new node);
				}
			}
		}
	}
}

class city extends graph {
	constructor (seed) {
		super([], []);
		this.nodes     = [];
		this.edges     = [];
		this.buildings = [];
		this.trees     = [];
		this.__seed    = seed;
		this.__grid    = false;
		this.__grammarThreshold = 0.2;
	}
	generate (depth, detail, scale) {
		this.depth  = depth;
		this.detail = detail;
		this.scale  = scale;
		// We will start with generating nodes for the edges of the main road to go on.
		this.nodes.push(new node(0.5, 0.5));
		for (let i = 0; i < detail; i ++) {
			if (this.psuedoRandomValue() > 0.95) {
				if (this.psuedoRandomValue() > 0.5) {
					this.nodes.push(new node(this.nodes[i].x + this.psuedoRandomValue() * scale, this.nodes[i].y));
				} else {
					this.nodes.push(new node(this.nodes[i].x, this.nodes[i].y + this.psuedoRandomValue() * scale / depth / detail));
				}
				this.edges.push(new edge(this.nodes[i], this.nodes[i + 1]));
			} else {
				this.nodes.push(new node(this.nodes[i].x + this.psuedoRandomValue() * scale / depth / detail, this.nodes[i].y + this.psuedoRandomValue() * scale / depth / detail));
				this.edges.push(new edge(this.nodes[i], this.nodes[i + 1]));
			}
		}
		for (let l = 0; l < depth; l ++) {
			for (let i = 0; i < this.nodes.length; i += 2) {
				let new_node;
				if (this.psuedoRandomValue() > 0.95) {
					if (this.psuedoRandomValue() > 0.5) {
						new_node = new node(this.nodes[i].x + this.psuedoRandomValue() * scale, this.nodes[i].y);
					} else {
						new_node = new node(this.nodes[i].x, this.nodes[i].y + this.psuedoRandomValue() * scale);
					}
					this.edges.push(new edge(this.nodes[i], new_node));
					this.nodes.push(new_node);
				} else {
					new_node = new node(this.nodes[i].x + this.psuedoRandomValue() * scale, this.nodes[i].y + this.psuedoRandomValue() * scale);
					this.edges.push(new edge(this.nodes[i], new_node));
					this.nodes.push(new_node);
					
				}
			}
		}
		this.addBuildings();
	}
	generate_alg2 (nodes, connections_per, scale) {
		this.scale = scale;
		let d = (x1, y1, x2, y2) => Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
		for (let i = 0; i < nodes; i ++) {
			this.nodes.push(new node((this.psuedoRandomValue() + 0.5) * scale, (this.psuedoRandomValue() + 0.5) * scale));
		}
		for (let n = 0; n < nodes; n ++) {
			let canidates = [];
			let can_dists = [];
			for (let i = 0; i < nodes; i ++) {
				canidates.push(this.nodes[i]);
			}
			for (let i = 0; i < nodes; i ++) {
				can_dists.push(d(this.nodes[i].x, this.nodes[i].y, this.nodes[n].x, this.nodes[n].y));
			}
			let out = groupSort(can_dists, canidates)[1].slice(1, connections_per + 1);
			for (let i = 0; i < this.edges.length; i ++) {
				for (let j = 0; j < out.length; j ++) {
					if ((this.edges[i].nodes[0] == out[j] && this.edges[i].nodes[1] == this.nodes[n]) || (this.edges[i].nodes[1] == out[j] && this.edges[i].nodes[0] == this.nodes[n])) {
						out.slice(j, 1);
					}
				}
			}
			for (let i = 0; i < out.length; i ++) {
				this.edges.push(new edge(this.nodes[n], out[i]));
			}
		}
		this.addBuildings();
	}
	addBuildings () {
		for (let i = 0; i < this.nodes.length; i ++) {
			let nod = 0;
			for (let h = 0; h < this.edges.length; h ++) {
				if (this.edges[h].nodes[0] == this.nodes[i] || this.edges[h].nodes[1] == this.nodes[i]) {
					nod ++;
				}
			}
			if (nod == 1) {
				this.buildings.push(new building(this.psuedoRandomValue() + 0.5, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue(), false));
				this.buildings.push(new building(this.psuedoRandomValue() + 0.5, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue(), false));
				this.buildings.push(new building(this.psuedoRandomValue() + 0.5, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue(), false));
			}
		}
		for (let i = 0; i < this.nodes.length; i ++) {
			if (this.psuedoRandomValue() > 0.4) {
				this.buildings.push(new building((this.psuedoRandomValue() + 0.5) * 3, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue(), false));
				this.buildings.push(new building((this.psuedoRandomValue() + 0.5) * 3, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue(), false));
				this.buildings.push(new building((this.psuedoRandomValue() + 0.5) * 3, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue(), false));
			}
		}
	}
	addGrammaredBuildings (count) {
		count = count || 10000;
		let tests = [];
		for (let i = 0; i < count; i ++) {
			tests.push({x : (this.psuedoRandomValue() + 0.5) * this.scale, y : (this.psuedoRandomValue() + 0.5) * this.scale});
		}
		for (let i = 0; i < count; i ++) {
			if (this.passesGrammar(tests[i])) {
				this.buildings.push(new building((this.psuedoRandomValue() + 1) / 2, tests[i].x, tests[i].y, (this.psuedoRandomValue() + 1) / 2, (this.psuedoRandomValue() + 1) / 2, this.psuedoRandomValue(), this.psuedoRandomValue() > 0.45));
			} else if (this.psuedoRandomValue() > 0.49) {
				this.trees.push(new tree(this.psuedoRandomValue() + 0.5, tests[i].x, tests[i].y, (this.psuedoRandomValue() + 0.5) / 2, this.psuedoRandomValue()));
			}
		}
	}
	addGridGovernedGrammaredBuildings (h, w) {
		let tests = [];
		let s = (h + w) / 2;
		for (let x = 0; x < w; x ++) {
			for (let y = 0; y < h; y ++) {
				tests.push({x : (this.scale / w) * x, y : (this.scale / h) * y});
			}
		}
		for (let i = 0; i < tests.length; i ++) {
			if (this.passesGrammar(tests[i])) {
				if (this.psuedoRandomValue() > -0.4) {
					this.buildings.push(new building(this.scale / (0.4 * s) /*(this.psuedoRandomValue() + 0.5) / 2*/, tests[i].x, tests[i].y, this.scale / s, this.scale / s, 0, this.psuedoRandomValue() > 0.45));
				} else {
					this.trees.push(new tree(this.scale / (0.4 * s), tests[i].x, tests[i].y, this.scale / (1.5 * s), 0));
				}
			}
		}
	}
	passesGrammar (building_loc) {
		let sqr = (x) => x * x
		let dist2 = (v, w) => sqr(v.x - w.x) + sqr(v.y - w.y)
		let distToSegmentSquared = (p, v, w) => {
			let l2 = dist2(v, w);
			if (l2 == 0) return dist2(p, v);
			let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
			t = Math.max(0, Math.min(1, t));
			return dist2(p, {x: v.x + t * (w.x - v.x), y: v.y + t * (w.y - v.y)});
		}
		let distToSegment = (p, v, w) => Math.sqrt(distToSegmentSquared(p, v, w));
		let passes = [];
		let d = (p1, p2, x0, y0) => {
			return ((Math.abs((p2.y - p1.y) * x0 -
					(p2.x - p1.x) * y0 +
					p2.x * p1.y -
					p2.y * p1.x)) /
				(Math.pow((Math.pow(p2.y - p1.y, 2) +
					Math.pow(p2.x - p1.x, 2)),
					0.5)));
		};
		for (let i = 0; i < this.edges.length; i ++) {
			//passes.push(distToSegment(this.edges[i].nodes[0], this.edges[i].nodes[1], {x : building_loc.x, y : building_loc.y}) > this.__grammarThreshold);
			passes.push(d(this.edges[i].nodes[0], this.edges[i].nodes[1], building_loc.x, building_loc.y) > this.__grammarThreshold);
		}
		return passes.every(e => e);
	}
	psuedoRandomValue () {
		this.__seed = 0 || this.__seed;
		let n = Math.sin(this.__seed ++) * 1e4;
		return (n - Math.floor(n)) - 0.5;
	}
}

class point {
	constructor (x, y) {
		this.x = x;
		this.y = y;
	}
}

class vector {
	constructor (x, y) {
		this.x = x;
		this.y = y;
	}
	static fromPoints (x1, y1, x2, y2) {
		return new vector(x2 - x1, y2 - y1);
	}
	orthogonalize () {
		return new vector((this.y * -1), this.x);
	}
	scale (scalar) {
		return new vector(this.x * scalar, this.y * scalar);
	}
	negate () {
		return this.scale(-1)
	}
	length () {
		return Math.sqrt(this.x * this.x, this.y * this.y);
	}
	add (another_vec) {
		return new vector(this.x + another_vec.x, this.y + another_vec.y);
	}
	offset (point) {
		return new point(this.x + point.x, this.y + point.y);
	}
	normalize () {
		return this.scale(1 / this.length() ? 1 : this.length());
	}
}
