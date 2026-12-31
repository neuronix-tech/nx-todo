use objc2_foundation::{NSPoint, NSRect, NSSize};

pub fn place_window(window: NSRect, current: Option<NSRect>, target: NSRect) -> NSRect {
    let is_same_display = current == Some(target);
    let (x, width) = place_axis(
        (window.origin.x, window.size.width),
        current.map(|area| area.size.width),
        (target.origin.x, target.size.width),
        is_same_display,
    );
    let (y, height) = place_axis(
        (window.origin.y, window.size.height),
        current.map(|area| area.size.height),
        (target.origin.y, target.size.height),
        is_same_display,
    );
    NSRect::new(NSPoint::new(x, y), NSSize::new(width, height))
}

pub fn place_in_top_right_corner(window: NSSize, display: NSRect) -> NSRect {
    let width = window.width.min(display.size.width);
    let height = window.height.min(display.size.height);
    let right = display.origin.x + display.size.width;
    let top = display.origin.y + display.size.height;
    NSRect::new(
        NSPoint::new(right - width, top - height),
        NSSize::new(width, height),
    )
}

pub fn place_in_bottom_right_corner(window: NSSize, display: NSRect) -> NSRect {
    let width = window.width.min(display.size.width);
    let height = window.height.min(display.size.height);
    let right = display.origin.x + display.size.width;
    NSRect::new(
        NSPoint::new(right - width, display.origin.y),
        NSSize::new(width, height),
    )
}

fn place_axis(
    (start, length): (f64, f64),
    current_length: Option<f64>,
    (target_start, target_length): (f64, f64),
    is_same_display: bool,
) -> (f64, f64) {
    let fills_display = current_length.is_some_and(|current| length >= current);
    if fills_display || length >= target_length {
        return (target_start, target_length);
    }
    let room = target_length - length;
    let placed = if is_same_display {
        start.clamp(target_start, target_start + room)
    } else {
        target_start + (room / 2.0).round()
    };
    (placed, length)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rect(x: f64, y: f64, width: f64, height: f64) -> NSRect {
        NSRect::new(NSPoint::new(x, y), NSSize::new(width, height))
    }

    fn laptop() -> NSRect {
        rect(0.0, 0.0, 1512.0, 944.0)
    }

    fn external() -> NSRect {
        rect(-1920.0, 200.0, 1920.0, 1055.0)
    }

    #[test]
    fn stays_in_place_on_the_same_display() {
        let window = rect(40.0, 20.0, 1000.0, 700.0);
        assert_eq!(place_window(window, Some(laptop()), laptop()), window);
    }

    #[test]
    fn comes_back_inside_the_same_display() {
        let window = rect(1400.0, -300.0, 1000.0, 700.0);
        assert_eq!(
            place_window(window, Some(laptop()), laptop()),
            rect(512.0, 0.0, 1000.0, 700.0)
        );
    }

    #[test]
    fn is_centered_with_its_size_on_another_display() {
        let window = rect(40.0, 20.0, 1000.0, 700.0);
        assert_eq!(
            place_window(window, Some(laptop()), external()),
            rect(-1460.0, 378.0, 1000.0, 700.0)
        );
    }

    #[test]
    fn shrinks_to_fit_a_smaller_display() {
        let window = rect(-1900.0, 210.0, 1800.0, 1000.0);
        assert_eq!(place_window(window, Some(external()), laptop()), laptop());
    }

    #[test]
    fn fills_the_other_display_when_it_filled_the_first() {
        assert_eq!(
            place_window(laptop(), Some(laptop()), external()),
            external()
        );
    }

    #[test]
    fn is_centered_when_its_display_is_gone() {
        let window = rect(5000.0, 5000.0, 1000.0, 700.0);
        assert_eq!(
            place_window(window, None, laptop()),
            rect(256.0, 122.0, 1000.0, 700.0)
        );
    }

    #[test]
    fn goes_to_the_top_right_corner_of_any_display() {
        let size = NSSize::new(440.0, 700.0);
        assert_eq!(
            place_in_top_right_corner(size, laptop()),
            rect(1072.0, 244.0, 440.0, 700.0)
        );
        assert_eq!(
            place_in_top_right_corner(size, external()),
            rect(-440.0, 555.0, 440.0, 700.0)
        );
    }

    #[test]
    fn goes_to_the_bottom_right_corner_of_any_display() {
        let size = NSSize::new(416.0, 520.0);
        assert_eq!(
            place_in_bottom_right_corner(size, laptop()),
            rect(1096.0, 0.0, 416.0, 520.0)
        );
        assert_eq!(
            place_in_bottom_right_corner(size, external()),
            rect(-416.0, 200.0, 416.0, 520.0)
        );
    }

    #[test]
    fn shrinks_in_the_corner_of_a_short_display() {
        let display = rect(0.0, 80.0, 1280.0, 600.0);
        assert_eq!(
            place_in_top_right_corner(NSSize::new(440.0, 700.0), display),
            rect(840.0, 80.0, 440.0, 600.0)
        );
    }
}
