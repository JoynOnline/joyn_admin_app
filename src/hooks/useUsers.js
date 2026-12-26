import { useApi } from '../components/ui'
import { listUsers } from '../services/userService'

export function useUsers(filters) {
  return useApi(() => listUsers(filters), [JSON.stringify(filters)])
}
