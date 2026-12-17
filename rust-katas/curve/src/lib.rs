//! Kata 3 — points on y^2 = x^3 + A x + B over F_P. The formulas need only A.
use forge_support::Fp;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Point<const P: u64> {
    Infinity,
    Affine { x: Fp<P>, y: Fp<P> },
}

/// -(x, y) = (x, -y)
pub fn neg<const P: u64>(p: Point<P>) -> Point<P> {
    todo!()
}

/// Group law. Handle: infinity, opposite points, doubling, the general case.
pub fn add<const P: u64>(a: Fp<P>, p: Point<P>, q: Point<P>) -> Point<P> {
    todo!()
}

/// k * p by double-and-add.
pub fn mul<const P: u64>(a: Fp<P>, k: u64, p: Point<P>) -> Point<P> {
    todo!()
}
