//! Shared wire types and validation only. Synthetic fixtures, no authentication.
use serde::{Deserialize, Serialize};
use std::{collections::HashSet, io::Read, path::Path};

#[derive(Clone, Deserialize, Serialize, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct Setup {
    pub election: String,
    pub candidates: Vec<String>,
    // Absence identifies the original stop-at-tie fixtures. Never upgrade a saved election.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub tie_policy: Option<TiePolicy>,
}

#[derive(Clone, Deserialize, Serialize, PartialEq, Eq)]
#[serde(tag = "rule", rename_all = "SCREAMING_SNAKE_CASE", deny_unknown_fields)]
pub enum TiePolicy {
    Stop {},
    Star {
        #[serde(default, skip_serializing_if = "Option::is_none")]
        lot_order: Option<Vec<String>>,
    },
}

impl Default for TiePolicy {
    fn default() -> Self {
        Self::Star { lot_order: None }
    }
}

#[derive(Clone, Copy, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum TieStep {
    HeadToHead,
    TotalStars,
    FiveStarRatings,
    LotOrder,
    ColumnOrder,
}
#[derive(Clone, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum State {
    Cast,
    Challenged,
    Abandoned,
}

#[derive(Clone, Deserialize, Serialize, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct Attempt {
    pub id: String,
    pub state: State,
    pub scores: Vec<i64>,
}
#[derive(Clone, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Record {
    pub setup: Setup,
    pub attempts: Vec<Attempt>,
}

#[derive(Deserialize, Serialize, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct Report {
    pub setup: Setup,
    pub counted: u32,
    pub challenged: u32,
    pub abandoned: u32,
    pub scores: Vec<u32>,
    pub finalists: Option<[String; 2]>,
    pub preferences: Option<[u32; 3]>,
    pub status: String,
    pub winner: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub scoring_tiebreak: Option<TieStep>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub runoff_tiebreak: Option<TieStep>,
}

pub fn read_json<T: serde::de::DeserializeOwned + Serialize>(path: &Path) -> Result<T, String> {
    if !path.is_file() {
        return Err("READ_ERROR".into());
    }
    let mut data = Vec::new();
    std::fs::File::open(path)
        .map_err(|_| "READ_ERROR")?
        .take(4_194_305)
        .read_to_end(&mut data)
        .map_err(|_| "READ_ERROR")?;
    if data.len() > 4_194_304 {
        return Err("FILE_LIMIT".into());
    }
    parse_json(&data)
}

pub fn parse_json<T: serde::de::DeserializeOwned + Serialize>(data: &[u8]) -> Result<T, String> {
    // Parse directly into deny_unknown_fields structs FIRST. Derived struct
    // visitors reject repeated fields before Value can collapse them.
    let parsed: T = serde_json::from_slice(data)
        .map_err(|e| format!("INVALID_JSON at line {} column {}", e.line(), e.column()))?;
    // Serde also accepts positional structs and omitted Option fields. Require the exact wire shape.
    let raw: serde_json::Value = serde_json::from_slice(data).map_err(|_| "INVALID_JSON")?;
    if serde_json::to_value(&parsed).map_err(|_| "INVALID_JSON")? != raw {
        return Err("INVALID_SHAPE".into());
    }
    Ok(parsed)
}
fn distinct<'a>(ids: impl Iterator<Item = &'a String>) -> Result<(), String> {
    let mut seen = HashSet::new();
    for id in ids {
        if id.is_empty()
            || id.len() > 64
            || !id
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || b"_-".contains(&c))
        {
            return Err("INVALID_ID".into());
        }
        if !seen.insert(id) {
            return Err("DUPLICATE_ID".into());
        }
    }
    Ok(())
}
pub fn record(path: &Path) -> Result<Record, String> {
    validate(read_json(path)?)
}
pub fn validate(r: Record) -> Result<Record, String> {
    let n = r.setup.candidates.len();
    if !(2..=100).contains(&n) {
        return Err("CANDIDATE_LIMIT".into());
    }
    if r.attempts.len() > 10000 {
        return Err("ATTEMPT_LIMIT".into());
    }
    distinct(std::iter::once(&r.setup.election))?;
    distinct(r.setup.candidates.iter())?;
    if let Some(TiePolicy::Star {
        lot_order: Some(order),
    }) = &r.setup.tie_policy
    {
        if order.len() != n
            || distinct(order.iter()).is_err()
            || order.iter().any(|id| !r.setup.candidates.contains(id))
        {
            return Err("INVALID_LOT_ORDER".into());
        }
    }
    distinct(r.attempts.iter().map(|a| &a.id))?;
    for a in &r.attempts {
        if a.scores.len() != n {
            return Err(format!("SCORE_COUNT {}", a.id));
        }
        if a.scores.iter().any(|x| !(0..=5).contains(x)) {
            return Err(format!("SCORE_RANGE {}", a.id));
        }
    }
    Ok(r)
}
