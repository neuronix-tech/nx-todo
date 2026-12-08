import { useEffect, useRef, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { useAlarmSound } from "@/features/alarms/queries/use-alarm-sound"
import { useAlarmTones } from "@/features/alarms/queries/use-alarm-tones"
import { previewAlarmTone } from "@/features/alarms/services/preview-alarm-tone"
import { saveAlarmSound } from "@/features/alarms/services/save-alarm-sound"
import { stopAlarmPreview } from "@/features/alarms/services/stop-alarm-preview"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { AlarmSound } from "@/types/bindings/alarms"

import { errorToast } from "@/components/feedback/form-toast"
import { SettingRow } from "@/components/data-display/setting-rows"
import { OptionPicker } from "@/components/forms/option-picker"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { VolumeSlider } from "@/features/alarms/components/settings/volume-slider"
import { IconMusic, IconPlayerPlay, IconPlayerStop } from "@tabler/icons-react"

const SOUND_KEY = ["alarm-sound"]
const PREVIEW_MS = 4000

export function AlarmSoundCard() {
  const queryClient = useQueryClient()
  const { data: sound } = useAlarmSound()
  const { data: tones = [] } = useAlarmTones()
  const [draggedVolume, setDraggedVolume] = useState<number | null>(null)
  const [isPlaying, setPlaying] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { mutate: save } = useMutation({
    mutationFn: saveAlarmSound,
    scope: { id: "alarm-sound" },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: SOUND_KEY }),
  })
  const { mutate: preview } = useDesktopMutation(
    ({ tone, volume }: { tone: string; volume: number }) =>
      previewAlarmTone(tone, volume)
  )
  const { mutate: stop } = useDesktopMutation(stopAlarmPreview)
  const options = tones.map((tone) => ({
    value: tone.id,
    label: tone.name,
    group: tone.group,
    icon: <IconMusic />,
  }))
  const toneName =
    tones.find((tone) => tone.id === sound?.tone)?.name ?? "Choose a tone"

  useEffect(() => () => clearTimeout(timer.current), [])

  function play(next: AlarmSound) {
    clearTimeout(timer.current)
    preview({ tone: next.tone, volume: next.volume })
    setPlaying(true)
    timer.current = setTimeout(() => setPlaying(false), PREVIEW_MS)
  }

  function stopPlaying() {
    clearTimeout(timer.current)
    stop()
    setPlaying(false)
  }

  function change(values: Partial<AlarmSound>, shouldPlay: boolean) {
    if (!sound) return
    const next = { ...sound, ...values }
    void queryClient.cancelQueries({ queryKey: SOUND_KEY })
    queryClient.setQueryData(SOUND_KEY, next)
    save(next)
    if (shouldPlay) play(next)
  }

  function commitVolume(volume: number) {
    setDraggedVolume(null)
    change({ volume }, true)
  }

  if (!sound) return null

  return (
    <SettingsCard>
      <SettingRow
        label="Tone"
        hint="Choosing a tone plays it."
        control={
          <>
            <OptionPicker
              label="Alarm tone"
              options={options}
              selected={[sound.tone]}
              placeholder="Search tones..."
              className="w-40 justify-start"
              onChange={([tone]) => tone && change({ tone }, true)}
            >
              <IconMusic />
              {toneName}
            </OptionPicker>
            <Button
              variant="outline"
              size="sm"
              className="w-18"
              onClick={() => (isPlaying ? stopPlaying() : play(sound))}
            >
              {isPlaying ? <IconPlayerStop /> : <IconPlayerPlay />}
              {isPlaying ? "Stop" : "Play"}
            </Button>
          </>
        }
      />
      <SettingRow
        label="Volume"
        hint="Part of your Mac's volume. Letting go of the slider plays the tone at that volume, so you can check it with your earphones on."
        control={
          <VolumeSlider
            value={draggedVolume ?? sound.volume}
            onChange={setDraggedVolume}
            onCommit={commitVolume}
          />
        }
      />
      <SettingRow
        label="Start quietly"
        hint="The alarm starts at a fifth of the volume and rises smoothly to it in 15 seconds."
        control={
          <Switch
            aria-label="Start quietly"
            checked={sound.startsQuietly}
            onCheckedChange={(startsQuietly) =>
              change({ startsQuietly }, false)
            }
          />
        }
      />
    </SettingsCard>
  )
}
