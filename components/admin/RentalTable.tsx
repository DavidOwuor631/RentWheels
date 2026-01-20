import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table" // Note: Assuming standard shadcn table structure. I'll need to create this or mock simple table.

// Since I didn't create ui/table, I will make a simple one here.

export function RentalTable({ rentals }: { rentals: any[] }) {
    return (
        <div className="rounded-md border border-border">
            <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground uppercase">
                    <tr>
                        <th className="px-6 py-3">User</th>
                        <th className="px-6 py-3">Car</th>
                        <th className="px-6 py-3">Dates</th>
                        <th className="px-6 py-3">Cost</th>
                        <th className="px-6 py-3">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {rentals.map((rental) => (
                        <tr key={rental.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                            <td className="px-6 py-4 font-medium">{rental.user.name}</td>
                            <td className="px-6 py-4">{rental.car.make} {rental.car.model}</td>
                            <td className="px-6 py-4">
                                {new Date(rental.startDate).toLocaleDateString()} - {new Date(rental.endDate).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">${rental.totalCost}</td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-secondary">
                                    {rental.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
