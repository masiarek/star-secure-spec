//! Counting path for count, play and the browser demo. The verifier does its own recount.
use star_plaintext::{Attempt, Record, Report, Setup, State, TiePolicy, TieStep};
use std::cmp::Reverse;

fn preferences(cast: &[&Attempt], i: usize, j: usize) -> [u32; 3] {
    let mut votes = [0; 3];
    for a in cast {
        use std::cmp::Ordering::*;
        votes[match a.scores[i].cmp(&a.scores[j]) {
            Greater => 0,
            Less => 1,
            Equal => 2,
        }] += 1;
    }
    votes
}

// Refine only the group straddling the last available place. A candidate
// already through on the preceding test must keep that place. Candidates who
// advance move to the front of `group`, best first.
fn break_tie(
    setup: &Setup,
    cast: &[&Attempt],
    group: &mut [usize],
    places: usize,
    totals: &[u32],
    first_step: TieStep,
) -> Option<TieStep> {
    let TiePolicy::Star { lot_order } = setup.tie_policy.as_ref()? else {
        return None;
    };
    let mut points = vec![0; totals.len()];
    let mut tied = group;
    let mut needed = places;
    let rungs: &[TieStep] = if first_step == TieStep::HeadToHead {
        // Repeated head-to-head (QUESTIONS.md#repeat-head-to-head). Among the
        // candidates still tied, those who lost the most matchups drop out, as
        // long as enough remain for the open places. Otherwise everyone else
        // advances and the worst group is compared again. A drawn matchup is
        // not a loss. Stop when everyone has lost equally often.
        loop {
            for &i in tied.iter() {
                points[i] = tied
                    .iter()
                    .filter(|&&j| {
                        let [x, y, _] = preferences(cast, j, i);
                        x > y
                    })
                    .count() as u32;
            }
            tied.sort_by_key(|&i| (points[i], i));
            let worst = points[tied[tied.len() - 1]];
            let better = tied.partition_point(|&i| points[i] < worst);
            if better == 0 {
                break;
            }
            if better >= needed {
                tied = &mut tied[..better];
                if better == needed {
                    return Some(TieStep::HeadToHead);
                }
            } else {
                tied = &mut tied[better..];
                needed -= better;
            }
        }
        &[TieStep::FiveStarRatings]
    } else {
        &[TieStep::TotalStars, TieStep::FiveStarRatings]
    };
    for &step in rungs {
        for &i in tied.iter() {
            points[i] = match step {
                TieStep::TotalStars => totals[i],
                _ => cast.iter().filter(|a| a.scores[i] == 5).count() as u32,
            };
        }
        tied.sort_by_key(|&i| Reverse(points[i]));
        let cutoff = points[tied[needed - 1]];
        if cutoff > points[tied[needed]] {
            return Some(step);
        }
        let start = tied.partition_point(|&i| points[i] > cutoff);
        let end = tied.partition_point(|&i| points[i] >= cutoff);
        tied = &mut tied[start..end];
        needed -= start;
    }
    if let Some(order) = lot_order {
        tied.sort_by_key(|&i| {
            order
                .iter()
                .position(|id| id == &setup.candidates[i])
                .unwrap()
        });
        Some(TieStep::LotOrder)
    } else {
        // Column order is an explicit practice fallback, never a simulated draw.
        tied.sort_unstable();
        Some(TieStep::ColumnOrder)
    }
}

pub fn count(Record { setup, attempts }: &Record) -> Report {
    let mut scores = vec![0; setup.candidates.len()];
    let mut cast = Vec::new();
    let (mut challenged, mut abandoned) = (0, 0);
    for a in attempts {
        match a.state {
            State::Cast => {
                cast.push(a);
                for (sum, x) in scores.iter_mut().zip(&a.scores) {
                    *sum += *x as u32;
                }
            }
            State::Challenged => challenged += 1,
            State::Abandoned => abandoned += 1,
        }
    }
    let mut order: Vec<_> = (0..scores.len()).collect();
    order.sort_by_key(|&i| Reverse(scores[i]));
    let mut report = Report {
        setup: setup.clone(),
        counted: cast.len() as u32,
        challenged,
        abandoned,
        scores,
        finalists: None,
        preferences: None,
        status: "UNRESOLVED_TIE".into(),
        winner: None,
        scoring_tiebreak: None,
        runoff_tiebreak: None,
    };
    if cast.is_empty() {
        report.status = "NO_BALLOTS".into();
        return report;
    }
    // Exactly two tied leaders still advance.
    let cutoff = report.scores[order[1]];
    let end = order.partition_point(|&i| report.scores[i] >= cutoff);
    if end > 2 {
        let start = usize::from(report.scores[order[0]] > cutoff);
        report.scoring_tiebreak = break_tie(
            setup,
            &cast,
            &mut order[start..end],
            2 - start,
            &report.scores,
            TieStep::HeadToHead,
        );
        if report.scoring_tiebreak.is_none() {
            return report;
        }
    }
    let (i, j) = (order[0], order[1]);
    let votes = preferences(&cast, i, j);
    let names = &setup.candidates;
    report.finalists = Some([names[i].clone(), names[j].clone()]);
    report.preferences = Some(votes);
    let winner = if votes[0] == votes[1] {
        let mut pair = [i, j];
        report.runoff_tiebreak = break_tie(
            setup,
            &cast,
            &mut pair,
            1,
            &report.scores,
            TieStep::TotalStars,
        );
        if report.runoff_tiebreak.is_none() {
            return report;
        }
        pair[0]
    } else if votes[0] > votes[1] {
        i
    } else {
        j
    };
    report.status = "DECIDED".into();
    report.winner = Some(names[winner].clone());
    report
}
