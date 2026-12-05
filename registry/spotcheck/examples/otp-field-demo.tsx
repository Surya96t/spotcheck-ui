"use client"

import * as React from "react"

import { OtpField } from "@/registry/spotcheck/components/spotcheck/otp-field"

const CODE_LENGTH = 6

export function OtpFieldDemo() {
  const [code, setCode] = React.useState("")
  const [checked, setChecked] = React.useState<string | null>(null)
  const wrong = checked !== null && checked !== "204816"

  return (
    <div className="flex flex-col gap-3">
      <OtpField
        label="Verification code"
        hint={`${code.length}/${CODE_LENGTH}`}
        length={CODE_LENGTH}
        value={code}
        onValueChange={(next) => {
          setCode(next)
          setChecked(null)
        }}
        onValueComplete={setChecked}
        error={wrong ? "That code didn't match. Check the latest email and try again." : undefined}
      />
      <p className="text-mute font-(family-name:--f-mono) text-[11.5px]">
        {checked === "204816" ? "Key rotation approved." : "Sent to the workspace owner. Try 204816."}
      </p>
    </div>
  )
}
