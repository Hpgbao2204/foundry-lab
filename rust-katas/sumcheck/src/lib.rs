//! Kata 6 — sumcheck for a multilinear polynomial given by its 2^n values on {0,1}^n.
//! Order: x1 is the most significant bit, so the first half of the table has x1 = 0.
use forge_support::Fp;

/// (s(0), s(1)) for the current first variable. This fixes the line s(X).
pub fn round_message<const P: u64>(table: &[Fp<P>]) -> (Fp<P>, Fp<P>) {
    todo!()
}

/// Fix the first variable to r. The table halves: new[i] = (1 - r) * low[i] + r * high[i].
pub fn fold<const P: u64>(table: &[Fp<P>], r: Fp<P>) -> Vec<Fp<P>> {
    todo!()
}

/// Run the prover on the given challenges and return all messages.
pub fn prove<const P: u64>(table: &[Fp<P>], challenges: &[Fp<P>]) -> Vec<(Fp<P>, Fp<P>)> {
    todo!()
}

/// Check every round, then compare with `final_eval` = g(r1, ..., rn).
pub fn verify<const P: u64>(
    claim: Fp<P>,
    messages: &[(Fp<P>, Fp<P>)],
    challenges: &[Fp<P>],
    final_eval: Fp<P>,
) -> bool {
    todo!()
}
