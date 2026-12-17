//! Kata 2 — polynomials over a field. Coefficients go from the constant term up: [a0, a1, a2].
use forge_support::Fp;

/// Horner's rule.
pub fn eval<const P: u64>(coeffs: &[Fp<P>], x: Fp<P>) -> Fp<P> {
    todo!()
}

/// Schoolbook product. The product with an empty polynomial is empty.
pub fn mul<const P: u64>(a: &[Fp<P>], b: &[Fp<P>]) -> Vec<Fp<P>> {
    todo!()
}

/// Value at `at` of the unique lowest-degree polynomial through `points`.
/// None if two points share the same x.
pub fn interpolate_at<const P: u64>(points: &[(Fp<P>, Fp<P>)], at: Fp<P>) -> Option<Fp<P>> {
    todo!()
}
