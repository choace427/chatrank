import React, { Fragment, useId } from 'react'
import { styled } from '@chatrank/styled'
import { City } from 'iconoir-react'

const Container = styled.div('ds-tabs ds-tabs-border')
const TabLabel = styled.label('ds-tab')
const TabContent = styled.div('ds-tab-content mt-4')

type TabProps = {
  tabs: { key: string; icon?: typeof City; label: React.ReactNode | string; content: React.ReactNode }[]
  defaultTab?: string
  checked?: string
  onChange?: (key: string) => void
}
export const Tabs = ({ tabs, defaultTab, checked, onChange }: TabProps) => {
  const id = useId()
  const isControlled = !!checked
  return (
    <Container>
      {tabs.map((tab, index) => (
        <Fragment key={index}>
          <TabLabel>
            {isControlled ? (
              <input type="radio" name={id} checked={checked === tab.key} onChange={() => onChange?.(tab.key)} />
            ) : (
              <input type="radio" name={id} defaultChecked={!!defaultTab ? defaultTab === tab.key : index === 0} />
            )}
            {tab.icon && <tab.icon className="size-4 me-2" />}
            {tab.label}
          </TabLabel>
          <TabContent>{tab.content}</TabContent>
        </Fragment>
      ))}
    </Container>
  )
}
