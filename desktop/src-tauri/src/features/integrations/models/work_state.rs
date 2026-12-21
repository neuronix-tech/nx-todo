#[derive(Clone, Copy, Debug, PartialEq)]
pub enum WorkState {
    Working,
    Reviewing,
    Delivered,
    Dropped,
    Requested,
    Answered,
}
