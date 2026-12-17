//! Kata 1 — a prime field. P can be as large as 2^61 - 1, so plain u64 multiplication overflows.
use std::ops::{Add, Mul, Sub};

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Fp<const P: u64>(u64);

impl<const P: u64> Fp<P> {
    /// Reduce x into 0..P.
    pub fn new(x: u64) -> Self {
        todo!()
    }
    pub fn value(self) -> u64 {
        self.0
    }
    /// Square-and-multiply: about log2(e) steps.
    pub fn pow(self, e: u64) -> Self {
        todo!()
    }
    /// Multiplicative inverse, None for zero.
    pub fn inv(self) -> Option<Self> {
        todo!()
    }
}

impl<const P: u64> Add for Fp<P> {
    type Output = Self;
    fn add(self, rhs: Self) -> Self {
        todo!()
    }
}
impl<const P: u64> Sub for Fp<P> {
    type Output = Self;
    fn sub(self, rhs: Self) -> Self {
        todo!()
    }
}
impl<const P: u64> Mul for Fp<P> {
    type Output = Self;
    fn mul(self, rhs: Self) -> Self {
        todo!()
    }
}
