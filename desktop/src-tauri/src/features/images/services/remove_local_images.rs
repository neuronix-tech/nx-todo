use super::add_image::LOCAL_SCHEME;

pub fn remove_local_images(text: &str) -> String {
    let mut kept = String::new();
    let mut rest = text;
    while let Some(start) = rest.find("![") {
        let image = &rest[start..];
        let address = image.find("](").map(|middle| &image[middle + 2..]);
        let end = image.find(')').map(|end| end + 1);
        match (address, end) {
            (Some(address), Some(end)) if address.starts_with(LOCAL_SCHEME) => {
                kept.push_str(&rest[..start]);
                rest = &image[end..];
            }
            _ => {
                kept.push_str(&rest[..start + 2]);
                rest = &image[2..];
            }
        }
    }
    kept.push_str(rest);
    kept
}

#[cfg(test)]
mod tests {
    use super::remove_local_images;

    #[test]
    fn removes_only_the_images_kept_on_this_mac() {
        let text = "a ![one](nx-image:1) b ![two](https://acme.com/2.png) ![";
        assert_eq!(
            remove_local_images(text),
            "a  b ![two](https://acme.com/2.png) !["
        );
    }
}
