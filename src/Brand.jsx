import React from 'react'

// Use a single graphic at rest. Only the opening needs two independent layers.
export function Brand({ standalone = false, light = false }) {
  if (light)
    return <img className="form-logo" src="/logo-light.svg" alt="ToolLanding" width="678" height="108" />
  if (standalone)
    return (
      <span className="brand" aria-hidden="true">
        <span className="stamp">
          <img className="punch" alt="" src="/punch.svg" width="96" height="104" />
          <img className="platen" alt="" src="/platen.svg" width="96" height="104" />
        </span>
      </span>
    )
  return (
    <span className="brand">
      <img className="compact-mark" src="/die-fit.svg" alt="" width="96" height="104" />
      <span className="signature">
        <img src="/logo-dark.svg" width="678" height="108" alt="ToolLanding" />
      </span>
    </span>
  )
}
