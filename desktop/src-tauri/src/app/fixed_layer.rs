use std::{
    ffi::{CStr, c_char, c_int, c_void},
    mem::transmute,
    ptr::null,
    sync::OnceLock,
};

use objc2_app_kit::NSWindow;
use objc2_foundation::{NSArray, NSNumber};

const ALREADY_LOADED: *mut c_void = -2_isize as *mut c_void;
const CREATE_OPTIONS: c_int = 1;
const ABOVE_SPACES: c_int = 1;

type Connection = c_int;
type Space = u64;
type Numbers = NSArray<NSNumber>;

unsafe extern "C" {
    fn dlsym(library: *mut c_void, name: *const c_char) -> *mut c_void;
}

struct FixedLayer {
    connection: Connection,
    space: Space,
    add_windows: unsafe extern "C" fn(Connection, &Numbers, &Numbers),
}

pub fn keep_in_place_across_spaces(window: &NSWindow) {
    static LAYER: OnceLock<Option<FixedLayer>> = OnceLock::new();
    match LAYER.get_or_init(create_layer) {
        Some(layer) => {
            let windows =
                NSArray::from_retained_slice(&[NSNumber::new_isize(window.windowNumber())]);
            let spaces = NSArray::from_retained_slice(&[NSNumber::new_u64(layer.space)]);
            unsafe { (layer.add_windows)(layer.connection, &windows, &spaces) };
        }
        None => log::warn!("This version of macOS has no layer above the Spaces"),
    }
}

fn create_layer() -> Option<FixedLayer> {
    let connect = find(c"CGSMainConnectionID")?;
    let create = find(c"CGSSpaceCreate")?;
    let set_level = find(c"CGSSpaceSetAbsoluteLevel")?;
    let show = find(c"CGSShowSpaces")?;
    let add_windows = find(c"CGSAddWindowsToSpaces")?;
    unsafe {
        let connect: unsafe extern "C" fn() -> Connection = transmute(connect);
        let create: unsafe extern "C" fn(Connection, c_int, *const c_void) -> Space =
            transmute(create);
        let set_level: unsafe extern "C" fn(Connection, Space, c_int) = transmute(set_level);
        let show: unsafe extern "C" fn(Connection, &Numbers) = transmute(show);
        let connection = connect();
        let space = create(connection, CREATE_OPTIONS, null());
        set_level(connection, space, ABOVE_SPACES);
        show(
            connection,
            &NSArray::from_retained_slice(&[NSNumber::new_u64(space)]),
        );
        Some(FixedLayer {
            connection,
            space,
            add_windows: transmute::<
                *mut c_void,
                unsafe extern "C" fn(Connection, &Numbers, &Numbers),
            >(add_windows),
        })
    }
}

fn find(name: &CStr) -> Option<*mut c_void> {
    let function = unsafe { dlsym(ALREADY_LOADED, name.as_ptr()) };
    (!function.is_null()).then_some(function)
}
