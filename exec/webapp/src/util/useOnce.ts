import { useRef } from "react";

export const useOnce = (cb: () => void) => {
  const ref = useRef(false)
  if (ref.current) {
    return
  }
  cb()
  ref.current = true
}
