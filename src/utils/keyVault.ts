import { DefaultAzureCredential } from '@azure/identity'
import { SecretClient } from '@azure/keyvault-secrets'
import { envVariables } from '#/environment/index.ts'

type KeyVaultParams = {
  key: string
  vaultName?: string
}

let credential: DefaultAzureCredential | undefined
const secretClients = new Map<string, SecretClient>()

const getSecretClient = (vaultName: string): SecretClient => {
  credential ??= new DefaultAzureCredential({
    requiredEnvVars: ['AZURE_TOKEN_CREDENTIALS'],
  })

  let client = secretClients.get(vaultName)
  if (!client) {
    client = new SecretClient(`https://${vaultName}.vault.azure.net`, credential)
    secretClients.set(vaultName, client)
  }
  return client
}

export const getSecret = async ({ key, vaultName = envVariables.KEY_VAULT_NAME }: KeyVaultParams): Promise<string | undefined> => {
  const { value } = await getSecretClient(vaultName).getSecret(key)
  return value
}
