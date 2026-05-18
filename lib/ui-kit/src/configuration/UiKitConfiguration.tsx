import { createContext, useContext } from "react";
import { Link } from 'react-router'

interface UiKitConfiguration {
  LinkComponent?: typeof Link
}

const UiKitContext = createContext<UiKitConfiguration | null>(null)

const UiKitProvider = UiKitContext.Provider

type UiKitConfigurationProps = {
  children: React.ReactNode
  LinkComponent?: typeof Link
}

export const UiKitConfiguration = ({ children, LinkComponent }: UiKitConfigurationProps) => {
  return (
    <UiKitProvider value={{ LinkComponent }}>
      {children}
    </UiKitProvider>
  )
}

export const useUiKitConfiguraiton = () => {
  const context = useContext(UiKitContext)
  if (!context) {
    throw new Error('UiKitConfiguration not found')
  }
  return context
}
