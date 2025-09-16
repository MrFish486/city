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
	constructor (height, x, y, width, depth) {
		this.height = height;
		this.x      = x;
		this.y      = y;
		this.width  = width;
		this.depth  = depth;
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
		this.nodes = [];
		this.edges = [];
		this.buildings = [];
		this.__seed = seed;
		this.__grid = false;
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
				this.buildings.push(new building(this.psuedoRandomValue() + 0.5, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5));
				this.buildings.push(new building(this.psuedoRandomValue() + 0.5, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5));
				this.buildings.push(new building(this.psuedoRandomValue() + 0.5, this.nodes[i].x, this.nodes[i].y, this.psuedoRandomValue() + 0.5, this.psuedoRandomValue() + 0.5));
			}
		}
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
