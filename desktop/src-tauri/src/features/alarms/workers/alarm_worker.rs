use crate::{
    core::context::app_context::SharedContext,
    features::alarms::{
        repository::alarms::has_ringing,
        services::{
            alarm_sound::play_alarm_sound,
            ring_due_alarms::{ring_due_alarms, time_until_next_ring},
        },
    },
};

pub async fn run_alarm_worker(context: SharedContext) {
    let mut has_rung = has_ringing(&context.db).await.unwrap_or_default();
    loop {
        match ring_due_alarms(&context).await {
            Ok(rang) => has_rung |= rang,
            Err(error) => log::error!("{error}"),
        }
        if has_rung {
            context.alarm_rang.notify_one();
            tokio::spawn(play_alarm_sound(context.clone()));
            has_rung = false;
        }
        let wait = time_until_next_ring(&context)
            .await
            .unwrap_or_else(|error| {
                log::error!("{error}");
                std::time::Duration::from_secs(15)
            });
        tokio::select! {
            () = tokio::time::sleep(wait) => {}
            () = context.alarms_changed.notified() => {}
        }
    }
}
