
import { useEffect, useState } from 'react'
import { getBranches } from '../api/endpoints'

export default function useBranches() {
  const [branches, setBranches] = useState([])

  useEffect(() => {
    getBranches()
      .then(setBranches)
      .catch(() => setBranches([]))
  }, [])

  return branches
}
