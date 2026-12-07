use super::{item_action::ItemAction, item_fix::ItemFix};

pub enum ItemState {
    Closed(String),
    Closable { text: String, action: ItemAction },
    Blocked { text: String, fix: Option<ItemFix> },
}
