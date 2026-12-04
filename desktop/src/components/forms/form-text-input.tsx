import {
  type ControllerRenderProps,
  type FieldError as RHFFieldError,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import { cn } from "@/lib/utils"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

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
  type?: string
  placeholder?: string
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
  type = "text",
  placeholder,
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
        {label}
        {!optional && " *"}
      </FieldLabel>
      <div className="relative">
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
          onChange={field?.onChange}
        />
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
