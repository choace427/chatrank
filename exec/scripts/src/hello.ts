import { loadLocalSecrets } from '@chatrank/config/loadLocalSecrets'


const main = async () => {
  const env = await loadLocalSecrets()
  console.log(env)
}

main()