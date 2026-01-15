import { 
  Check,
  X,
  ArrowRight,
  Calendar,
  List,
  ChevronDown,
  ChevronRight
} from "lucide-react";
import { useState } from "react";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
import { formatDate, formatCurrency, formatTime } from "@/components/functions/Format";
import { formatTotal } from "@/components/functions/WorkerFunctions";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

const WorkerTable = ({ worker }) => {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'month'
  const [expandedMonths, setExpandedMonths] = useState({});

  const getColor = (message) => {
    if (message.includes('On Time')){
      return 'bg-gray-500'
    } else if (message.includes('Late')){
      return 'bg-red-500'
    } else {
      return 'bg-green-500'
    }
  }

  // Group carts by month/year
  const groupByMonth = (carts) => {
    const grouped = {};
    
    carts.forEach(cart => {
      const date = new Date(cart.date);
      const monthYear = `${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`;
      
      if (!grouped[monthYear]) {
        grouped[monthYear] = {
          carts: [],
          month: date.getMonth(),
          year: date.getFullYear(),
          sortDate: date
        };
      }
      
      grouped[monthYear].carts.push(cart);
    });

    // Sort by date (most recent first)
    return Object.entries(grouped).sort((a, b) => b[1].sortDate - a[1].sortDate);
  };

  // Calculate monthly totals
  const getMonthlyTotals = (carts) => {
    let totalHours = 0;
    let totalExpected = 0;
    let totalReturns = 0;
    let gamesWorked = carts.length;

    carts.forEach(cart => {
      const workerData = cart.cart_workers.find(w => w.worker_id === worker.id);
      if (workerData) {
        totalHours += parseFloat(workerData.hours) || 0;
      }
      totalExpected += parseFloat(cart.total_value) || 0;
      totalReturns += parseFloat(cart.worker_total) || 0;
    });

    return { totalHours, totalExpected, totalReturns, gamesWorked };
  };

  const toggleMonth = (monthYear) => {
    setExpandedMonths(prev => ({
      ...prev,
      [monthYear]: !prev[monthYear]
    }));
  };

  const renderTableRow = (cart) => (
    <TableRow key={cart.id}>
      <TableCell className="font-medium">{formatDate(cart?.date)}</TableCell>
      <TableCell onClick={() => window.location.href = `/games/${cart.game_id}`} className='flex items-center cursor-pointer'>
        {cart.game?.name.split('v ')[1]} 
        <Tooltip>
          <TooltipTrigger>
            <ArrowRight className="w-4 h-4 ml-2 cursor-pointer" />
          </TooltipTrigger>
          <TooltipContent>
            <p>View Game</p>
          </TooltipContent>
        </Tooltip>
      </TableCell>
      <TableCell>{cart?.cart_number}</TableCell>
      <TableCell>{cart.cart_workers.find(w => w.worker_id === worker.id).hours}</TableCell>
      <TableCell className="flex items-center gap-2">
        {(() => {
          const cw = cart.cart_workers.find(w => w.worker_id === worker.id);
          if (!cw) return <span className="text-gray-400">—</span>;

          return (
            <>
              <span className={`inline-block w-2 h-2 rounded-full ${getColor(cw.time_message)}`}></span>
              <span>{cw.time_message}</span>
            </>
          );
        })()}
      </TableCell>
      <TableCell>
        {cart.cart_workers.find(w => w.worker_id === worker.id)?.half_time 
          ? <Check className="text-green-600"/> 
          : <X className="text-red-600"/>
        }
      </TableCell>
      <TableCell className="text-right">
        <Tooltip>
          <TooltipTrigger>
            {formatTotal(cart.total_value, cart.worker_total)}
          </TooltipTrigger>
          <TooltipContent>
            <p>
              Expected Returns: {formatCurrency(cart.total_value)}
              <hr className="my-1" />
              Worker Returns: {formatCurrency(cart.worker_total)}
            </p>
          </TooltipContent>
        </Tooltip>
      </TableCell>
    </TableRow>
  );

  const sortedCarts = worker?.carts?.sort((a, b) => new Date(a.date) - new Date(b.date)) || [];

  return (
    <>
      {/* View Toggle */}
      <div className="flex justify-end gap-2 mb-4">
        <Button
          variant={viewMode === 'list' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('list')}
        >
          <List className="w-4 h-4 mr-2" />
          List View
        </Button>
        <Button
          variant={viewMode === 'month' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setViewMode('month')}
        >
          <Calendar className="w-4 h-4 mr-2" />
          Month View
        </Button>
      </div>

      {viewMode === 'list' ? (
        // Original List View
        <Table>
          <TableCaption>A list of {worker?.name} {worker?.last_name}'s work.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Date</TableHead>
              <TableHead>Game</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Attendance</TableHead>
              <TableHead>Half Time</TableHead>
              <TableHead className="text-right">Margin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedCarts.map(renderTableRow)}
          </TableBody>
        </Table>
      ) : (
        // Month View
        <div className="space-y-2">
          {groupByMonth(sortedCarts).map(([monthYear, data]) => {
            const isExpanded = expandedMonths[monthYear];
            const totals = getMonthlyTotals(data.carts);
            
            return (
              <div key={monthYear} className="border rounded-lg overflow-hidden">
                {/* Month Header */}
                <div 
                  className="bg-gray-50 p-4 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => toggleMonth(monthYear)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isExpanded ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                      <h3 className="text-sm font-semibold">{monthYear}</h3>
                      <span className="text-sm text-gray-600 hidden lg:block">
                        ({totals.gamesWorked} {totals.gamesWorked === 1 ? 'game' : 'games'})
                      </span>
                    </div>
                    
                    {/* Monthly Summary */}
                    <div className="flex gap-6 text-sm">
                      <div>
                        <span className="text-gray-600">Total Hours: </span>
                        <span className="font-semibold">{totals.totalHours.toFixed(1)}</span>
                      </div>
                      <div className="hidden lg:block">
                        <span className="text-gray-600">Expected: </span>
                        <span className="font-semibold">{formatCurrency(totals.totalExpected)}</span>
                      </div>
                      <div className="hidden lg:block">
                        <span className="text-gray-600">Returns: </span>
                        <span className="font-semibold">{formatCurrency(totals.totalReturns)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Margin: </span>
                        <span className={`font-semibold ${totals.totalReturns >= totals.totalExpected ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(totals.totalReturns - totals.totalExpected)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Table */}
                {isExpanded && (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">Date</TableHead>
                        <TableHead>Game</TableHead>
                        <TableHead>Position</TableHead>
                        <TableHead>Hours</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>Half Time</TableHead>
                        <TableHead className="text-right">Margin</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.carts.sort((a, b) => new Date(a.date) - new Date(b.date)).map(renderTableRow)}
                    </TableBody>
                  </Table>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export default WorkerTable;