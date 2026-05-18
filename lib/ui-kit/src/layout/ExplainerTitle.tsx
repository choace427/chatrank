type Props = {
  children: React.ReactNode
}
export const ExplainerTitle = (props: Props) => {
  return (
    <h2 className="text-3xl font-bold mt-2">{props.children}</h2>
  )
}

export const ExplainerSubtitle = (props: Props) => (
  <p className="mt-2 mx-auto opacity-70">
    {props.children}
  </p>
)