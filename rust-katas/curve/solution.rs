use forge_support::Fp;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Point<const P: u64> {
    Infinity,
    Affine { x: Fp<P>, y: Fp<P> },
}
use Point::{Affine, Infinity};

pub fn neg<const P: u64>(p: Point<P>) -> Point<P> {
    match p {
        Infinity => Infinity,
        Affine { x, y } => Affine { x, y: -y },
    }
}

pub fn add<const P: u64>(a: Fp<P>, p: Point<P>, q: Point<P>) -> Point<P> {
    let (x1, y1, x2, y2) = match (p, q) {
        (Infinity, r) | (r, Infinity) => return r,
        (Affine { x: x1, y: y1 }, Affine { x: x2, y: y2 }) => (x1, y1, x2, y2),
    };
    let (num, den) = if x1 == x2 {
        if y1 != y2 || y1 == Fp::ZERO {
            return Infinity; // vertical line
        }
        (Fp::new(3) * x1 * x1 + a, Fp::new(2) * y1) // tangent
    } else {
        (y2 - y1, x2 - x1) // chord
    };
    let s = num * den.inv().expect("denominator is nonzero here");
    let x3 = s * s - x1 - x2;
    Affine { x: x3, y: s * (x1 - x3) - y1 }
}

pub fn mul<const P: u64>(a: Fp<P>, mut k: u64, p: Point<P>) -> Point<P> {
    let (mut acc, mut base) = (Infinity, p);
    while k > 0 {
        if k & 1 == 1 {
            acc = add(a, acc, base);
        }
        base = add(a, base, base);
        k >>= 1;
    }
    acc
}
