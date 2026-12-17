import { useNavigate } from 'react-router-dom'

import { DEMO_CAREGIVER_ID } from '@/features/marketplace/data/seed'
import { errorMessage, useSignInAs } from '@/features/marketplace/hooks/queries'
import { toast } from '@/shared/ui/toast'

/** Signs in as the sample caregiver and opens their dashboard (demo only). */
export function TryCaregiverDemo({ className = '' }: { className?: string }) {
  const navigate = useNavigate()
  const signIn = useSignInAs()

  return (
    <button
      className={className}
      disabled={signIn.isPending}
      onClick={() =>
        signIn.mutate(DEMO_CAREGIVER_ID, {
          onSuccess: (session) => {
            toast.success(
              `Viewing the caregiver dashboard as ${session.name} (demo)`,
            )
            navigate('/account')
          },
          onError: (error) => toast.error(errorMessage(error)),
        })
      }
      type="button"
    >
      {signIn.isPending ? 'Opening…' : 'Try the caregiver dashboard (demo)'}
    </button>
  )
}
