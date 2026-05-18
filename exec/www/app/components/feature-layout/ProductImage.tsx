
type Props = {
  title: string
  productImage: string
}
export const ProductImage = ({ title, productImage }: Props) => {
  return (
    <div className="h-full w-full flex items-center justify-center">
      <img
        alt={title}
        loading="lazy"
        width={1408}
        height={2000}
        decoding="async"
        className="transition-all duration-500 ease-in-out object-cover object-top max-w-[80%] max-h-[80%] rounded-lg shadow-lg"
        src={productImage}
      />
    </div>
  )
}