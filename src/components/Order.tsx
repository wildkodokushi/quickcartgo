import { Button } from "./Button"

export default function Order() {
    return (
        <aside className="sticky top-10 h-[calc(100dvh-5rem)] w-104 min-h-0 rounded-2xl flex-shrink-0 bg-white !p-6 hidden xl:flex flex-col">
            <Button
                variant='secondary'
                className="!mt-auto w-full"
            >
                Continue
            </Button>
        </aside>
    )
}