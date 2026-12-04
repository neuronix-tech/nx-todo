import {
  type ControllerRenderProps,
  type FieldError as RHFFieldError,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import { cn } from "@/lib/utils"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface FormTextInputProps<T extends FieldValues, N extends FieldPath<T>> {
  id: string
  label: string
  optional?: boolean
  field?: ControllerRenderProps<T, N>
  error?: RHFFieldError
  isLoading?: boolean
  disabled?: boolean
  autoFocus?: boolean
  maxLength?: number
  uppercase?: boolean
  type?: string
  placeholder?: string
  prefix?: string
  labelHint?: string
  className?: string
}

export function FormTextInput<T extends FieldValues, N extends FieldPath<T>>({
  id,
  label,
  optional = false,
  field,
  error,
  isLoading = false,
  disabled = false,
  autoFocus = false,
  maxLength,
  uppercase = false,
  type = "text",
  placeholder,
  prefix,
  labelHint,
  className,
}: FormTextInputProps<T, N>) {
  const controlledValue =
    field && field.value !== null && field.value !== undefined
      ? String(field.value)
      : ""

  return (
    <Field
      data-invalid={!!error || undefined}
      className={cn("gap-1", className)}
    >
      <FieldLabel htmlFor={id}>
        {labelHint ? (
          <Tooltip disableHoverablePopup>
            <TooltipTrigger
              render={
                <span className="underline decoration-dotted underline-offset-4" />
              }
            >
              {label}
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              className="max-w-xs text-left text-xs"
            >
              {labelHint}
            </TooltipContent>
          </Tooltip>
        ) : (
          label
        )}
        {!optional && " *"}
      </FieldLabel>
      <div className="relative">
        {prefix ? (
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>{prefix}</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id={id}
              name={field?.name}
              ref={field?.ref}
              value={controlledValue}
              maxLength={maxLength}
              type={type}
              placeholder={placeholder}
              autoFocus={autoFocus}
              autoComplete="off"
              disabled={disabled || isLoading}
              aria-invalid={!!error || undefined}
              onBlur={field?.onBlur}
              onChange={(e) => {
                if (uppercase) {
                  e.target.value = e.target.value.toUpperCase()
                }
                field?.onChange?.(e)
              }}
            />
          </InputGroup>
        ) : (
          <Input
            id={id}
            name={field?.name}
            ref={field?.ref}
            value={controlledValue}
            maxLength={maxLength}
            type={type}
            placeholder={placeholder}
            autoFocus={autoFocus}
            autoComplete="off"
            disabled={disabled || isLoading}
            aria-invalid={!!error || undefined}
            onBlur={field?.onBlur}
            onChange={(e) => {
              if (uppercase) {
                e.target.value = e.target.value.toUpperCase()
              }
              field?.onChange?.(e)
            }}
          />
        )}
        {isLoading && (
          <div className="absolute inset-0 m-0.5 flex items-center justify-center bg-background">
            <Spinner />
          </div>
        )}
      </div>
      <FieldError errors={[error]} />
    </Field>
  )
}
