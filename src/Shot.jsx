import React from 'react'

// The anchor stays in the document. Its longer inner track lets the camera see
// both adjacent scenes at once without moving the anchor or intercepting wheel input.
export function Shot({ id, children, host }) {
  return (
    <div className="take" id={id} ref={host}>
      <div className="track">
        <div className="frame">{children}</div>
      </div>
    </div>
  )
}
