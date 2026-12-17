use forge_support::Fp;

fn line<const P: u64>(at0: Fp<P>, at1: Fp<P>, r: Fp<P>) -> Fp<P> {
    at0 + r * (at1 - at0)
}

pub fn round_message<const P: u64>(table: &[Fp<P>]) -> (Fp<P>, Fp<P>) {
    let (low, high) = table.split_at(table.len() / 2);
    let total = |half: &[Fp<P>]| half.iter().fold(Fp::ZERO, |acc, &v| acc + v);
    (total(low), total(high))
}

pub fn fold<const P: u64>(table: &[Fp<P>], r: Fp<P>) -> Vec<Fp<P>> {
    let (low, high) = table.split_at(table.len() / 2);
    low.iter().zip(high).map(|(&a, &b)| line(a, b, r)).collect()
}

pub fn prove<const P: u64>(table: &[Fp<P>], challenges: &[Fp<P>]) -> Vec<(Fp<P>, Fp<P>)> {
    let mut table = table.to_vec();
    let mut out = Vec::with_capacity(challenges.len());
    for &r in challenges {
        out.push(round_message(&table));
        table = fold(&table, r);
    }
    out
}

pub fn verify<const P: u64>(
    claim: Fp<P>,
    messages: &[(Fp<P>, Fp<P>)],
    challenges: &[Fp<P>],
    final_eval: Fp<P>,
) -> bool {
    if messages.len() != challenges.len() {
        return false;
    }
    let mut expected = claim;
    for (&(s0, s1), &r) in messages.iter().zip(challenges) {
        if s0 + s1 != expected {
            return false;
        }
        expected = line(s0, s1, r);
    }
    expected == final_eval
}
