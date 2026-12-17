use forge_support::Fp;

pub fn eval<const P: u64>(coeffs: &[Fp<P>], x: Fp<P>) -> Fp<P> {
    coeffs.iter().rev().fold(Fp::ZERO, |acc, &c| acc * x + c)
}

pub fn mul<const P: u64>(a: &[Fp<P>], b: &[Fp<P>]) -> Vec<Fp<P>> {
    if a.is_empty() || b.is_empty() {
        return vec![];
    }
    let mut out = vec![Fp::ZERO; a.len() + b.len() - 1];
    for (i, &x) in a.iter().enumerate() {
        for (j, &y) in b.iter().enumerate() {
            out[i + j] = out[i + j] + x * y;
        }
    }
    out
}

pub fn interpolate_at<const P: u64>(points: &[(Fp<P>, Fp<P>)], at: Fp<P>) -> Option<Fp<P>> {
    let mut sum = Fp::ZERO;
    for (i, &(xi, yi)) in points.iter().enumerate() {
        let (mut num, mut den) = (Fp::ONE, Fp::ONE);
        for (j, &(xj, _)) in points.iter().enumerate() {
            if i != j {
                num = num * (at - xj);
                den = den * (xi - xj);
            }
        }
        sum = sum + yi * num * den.inv()?; // den = 0 exactly when some xi = xj
    }
    Some(sum)
}
