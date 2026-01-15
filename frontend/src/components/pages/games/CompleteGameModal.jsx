import { markGameAsComplete } from "@/components/routes/GameRoutes"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Check } from "lucide-react"
import { toast } from "sonner"

const CompleteGameModal = ({ setGame, game }) => {
  const handleCompleteGame = async (id) => {
    try {
      const response = await markGameAsComplete(id)
      toast.success(`Game Completed`, {
        description: `${game?.name} has been marked as completed. You can now view the PDF Summary.`
      })
      setGame((prev) => ({ ...prev, complete_status: true }))
      window.location.reload()
    } catch (err) {
      toast.error("Failed to complete the game.")
      console.error(err)
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="inline-flex items-center px-2 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium transition-colors">
          <Check className="w-4 h-4 mr-2" /> Complete Game
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md p-0">
        <div className="px-6 pt-6 pb-4">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              Complete Game?
            </DialogTitle>
          </DialogHeader>
        </div>

        <Separator />

        <div className="px-6 py-3 space-y-0 text-sm text-muted-foreground">
          <DialogDescription>
            Are you sure you want to complete <strong>{game?.name}</strong>? This action{" "}
            <strong>cannot</strong> be undone.
          </DialogDescription>

          <DialogDescription>
            You'll be able to download a PDF summary in the <strong>Statistics</strong> section.
            This event has <strong>{game?.carts?.length}</strong> cart{game?.carts?.length !== 1 ? 's' : ''}.
          </DialogDescription>
        </div>

        <Separator />

        <div className="lg:mb-6 lg:mr-2 m-2">
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button onClick={() => handleCompleteGame(game?.id)}>
                Confirm
              </Button>
            </DialogClose>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default CompleteGameModal