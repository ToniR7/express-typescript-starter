import type * as KeyVaultModule from '#/utils/keyVault.ts'

import { DefaultAzureCredential } from '@azure/identity'
import { SecretClient } from '@azure/keyvault-secrets'

const mockGetSecret = vi.fn()

vi.mock('@azure/identity', () => ({
  DefaultAzureCredential: vi.fn(
    class {
      getToken = vi.fn()
    },
  ),
}))

vi.mock('@azure/keyvault-secrets', () => ({
  SecretClient: vi.fn(
    class {
      getSecret = mockGetSecret
    },
  ),
}))

describe('getSecret', () => {
  let getSecret: typeof KeyVaultModule.getSecret

  beforeEach(async () => {
    vi.clearAllMocks()
    vi.resetModules()
    mockGetSecret.mockResolvedValue({ value: 'secret-value' })
    ;({ getSecret } = await import('#/utils/keyVault.ts'))
  })

  it('should read the secret from the vault configured in KEY_VAULT_NAME by default', async () => {
    const value = await getSecret({ key: 'my-secret' })

    expect(value).toEqual('secret-value')
    expect(SecretClient).toHaveBeenCalledWith('https://KEY_VAULT_NAME.vault.azure.net', expect.any(DefaultAzureCredential))
    expect(mockGetSecret).toHaveBeenCalledWith('my-secret')
  })

  it('should read the secret from the provided vault', async () => {
    await getSecret({ key: 'my-secret', vaultName: 'other-vault' })

    expect(SecretClient).toHaveBeenCalledWith('https://other-vault.vault.azure.net', expect.any(DefaultAzureCredential))
  })

  it('should reuse the credential and one client per vault across calls', async () => {
    await getSecret({ key: 'first' })
    await getSecret({ key: 'second' })
    await getSecret({ key: 'third', vaultName: 'other-vault' })

    expect(DefaultAzureCredential).toHaveBeenCalledTimes(1)
    expect(DefaultAzureCredential).toHaveBeenCalledWith({ requiredEnvVars: ['AZURE_TOKEN_CREDENTIALS'] })
    expect(SecretClient).toHaveBeenCalledTimes(2)
  })

  it('should return undefined when the secret has no value', async () => {
    mockGetSecret.mockResolvedValue({})

    expect(await getSecret({ key: 'empty-secret' })).toBeUndefined()
  })
})
