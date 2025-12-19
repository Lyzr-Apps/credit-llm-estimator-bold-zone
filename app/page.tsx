'use client'

import { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import {
  ChevronDown,
  ChevronUp,
  Zap,
  DollarSign,
  Calculator,
  AlertCircle,
  Loader2,
} from 'lucide-react'

// Type definitions
interface CalculationResult {
  status: 'success' | 'error'
  result?: {
    architecture: {
      pattern: string
      agentCount: number
      knowledgeBaseCount: number
      toolIntegrationCount: number
      description: string
    }
    costEstimate: {
      creationCost: number
      dailyOperationalCost: number
      monthlyOperationalCost: number
      totalMonthlyEstimate: number
      breakdown: {
        component: string
        quantity: number
        unitPrice: number
        subtotal: number
      }[]
    }
    tokenUsage: {
      inputTokensPerDay: number
      outputTokensPerDay: number
      totalTokensPerDay: number
      tokenCostPerDay: number
    }
    recommendations: string[]
    summary: string
  }
  message?: string
  metadata?: {
    agent_name: string
    timestamp: string
  }
}

interface ApiResponse {
  success: boolean
  response: CalculationResult
  raw_response: string
  agent_id: string
  user_id: string
  session_id: string
  timestamp: string
}

// Agent IDs
const MANAGER_AGENT_ID = '6945198fd9c1eef9bdbd387d'
const REQUIREMENTS_ANALYZER_AGENT_ID = '694519818c35493b7de6e7c9'
const SOLUTION_ARCHITECT_AGENT_ID = '6945198278787390cded7bb7'
const COST_CALCULATOR_AGENT_ID = '69451982d9c1eef9bdbd387c'

// Sample data for demonstration
const SAMPLE_RESULT: CalculationResult = {
  status: 'success',
  result: {
    architecture: {
      pattern: 'Single Agent Pattern',
      agentCount: 1,
      knowledgeBaseCount: 2,
      toolIntegrationCount: 2,
      description:
        'A single intelligent agent handles customer support queries, searches through 2 knowledge bases (product docs and FAQs), and integrates with Slack and email for message retrieval and sending.',
    },
    costEstimate: {
      creationCost: 50,
      dailyOperationalCost: 15.25,
      monthlyOperationalCost: 457.5,
      totalMonthlyEstimate: 507.5,
      breakdown: [
        {
          component: 'Agent',
          quantity: 1,
          unitPrice: 50,
          subtotal: 50,
        },
        {
          component: 'Knowledge Base',
          quantity: 2,
          unitPrice: 25,
          subtotal: 50,
        },
        {
          component: 'Tool Integration',
          quantity: 2,
          unitPrice: 20,
          subtotal: 40,
        },
        {
          component: 'Daily API Calls (500 queries)',
          quantity: 500,
          unitPrice: 0.0305,
          subtotal: 15.25,
        },
      ],
    },
    tokenUsage: {
      inputTokensPerDay: 50000,
      outputTokensPerDay: 25000,
      totalTokensPerDay: 75000,
      tokenCostPerDay: 0.75,
    },
    recommendations: [
      'Consider implementing response caching to reduce token usage',
      'Use GPT-5-Mini for routine queries to optimize costs',
      'Set up rate limiting to prevent unexpected spikes',
      'Monitor query patterns to identify optimization opportunities',
    ],
    summary:
      'For your customer support chatbot with 500 daily queries, we recommend a single agent architecture with 2 knowledge bases and email/Slack integration. This setup balances cost efficiency with capability, resulting in approximately $507.50/month in operational costs.',
  },
  message: 'Calculation completed successfully',
  metadata: {
    agent_name: 'Cost Calculator Agent',
    timestamp: new Date().toISOString(),
  },
}

// Header Component
function Header() {
  return (
    <div className="text-center mb-8">
      <div className="flex items-center justify-center gap-2 mb-2">
        <Zap className="w-8 h-8 text-blue-500" />
        <h1 className="text-4xl font-bold text-white">Lyzr</h1>
      </div>
      <h2 className="text-2xl font-semibold text-white mb-2">
        Credit Cost Calculator
      </h2>
      <p className="text-gray-400">
        Estimate your agent infrastructure costs instantly
      </p>
    </div>
  )
}

// Loading Spinner
function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
      <p className="text-gray-300">Analyzing your requirements...</p>
    </div>
  )
}

// Error Display
function ErrorDisplay({ message }: { message: string }) {
  return (
    <Card className="border-red-500/20 bg-red-500/5 mb-6">
      <CardContent className="pt-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-400 mb-1">Error</h3>
            <p className="text-red-300 text-sm">{message}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Architecture Summary Card
function ArchitectureSummaryCard({ result }: { result: CalculationResult['result'] }) {
  if (!result) return null

  const { architecture } = result

  return (
    <Card className="border-gray-700 bg-gray-900/50 overflow-hidden">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Calculator className="w-5 h-5 text-blue-500" />
          Architecture Summary
        </CardTitle>
        <CardDescription className="text-gray-400">
          Recommended system design for your use case
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Pattern
            </p>
            <p className="text-white text-lg font-semibold">{architecture.pattern}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Components
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {architecture.agentCount} Agent{architecture.agentCount !== 1 ? 's' : ''}
              </Badge>
              <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {architecture.knowledgeBaseCount} KB
                {architecture.knowledgeBaseCount !== 1 ? 's' : ''}
              </Badge>
              <Badge className="bg-green-500/20 text-green-300 border border-green-500/30">
                {architecture.toolIntegrationCount} Tool
                {architecture.toolIntegrationCount !== 1 ? 's' : ''}
              </Badge>
            </div>
          </div>
        </div>
        <Separator className="bg-gray-700" />
        <p className="text-gray-300 text-sm leading-relaxed">
          {architecture.description}
        </p>
      </CardContent>
    </Card>
  )
}

// Component Breakdown Table
function ComponentBreakdownTable({ result }: { result: CalculationResult['result'] }) {
  if (!result) return null

  const { costEstimate } = result

  return (
    <Card className="border-gray-700 bg-gray-900/50 overflow-hidden">
      <CardHeader>
        <CardTitle className="text-white">Component Breakdown</CardTitle>
        <CardDescription className="text-gray-400">
          Detailed cost analysis by component
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-gray-700 overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-800/50">
              <TableRow className="border-gray-700 hover:bg-gray-800/50">
                <TableHead className="text-gray-300">Component</TableHead>
                <TableHead className="text-gray-300 text-right">Qty</TableHead>
                <TableHead className="text-gray-300 text-right">Unit Price</TableHead>
                <TableHead className="text-gray-300 text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {costEstimate.breakdown.map((item, idx) => (
                <TableRow key={idx} className="border-gray-700 hover:bg-gray-800/30">
                  <TableCell className="text-gray-200">{item.component}</TableCell>
                  <TableCell className="text-gray-200 text-right">{item.quantity}</TableCell>
                  <TableCell className="text-gray-200 text-right">
                    ${item.unitPrice.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-blue-400 font-semibold text-right">
                    ${item.subtotal.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Creation Cost:</span>
            <span className="text-white font-semibold">
              ${costEstimate.creationCost.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Daily Operational:</span>
            <span className="text-white font-semibold">
              ${costEstimate.dailyOperationalCost.toFixed(2)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Token Usage Card
function TokenUsageCard({ result }: { result: CalculationResult['result'] }) {
  if (!result) return null

  const { tokenUsage } = result

  return (
    <Card className="border-gray-700 bg-gray-900/50">
      <CardHeader>
        <CardTitle className="text-white">Token Usage Estimates</CardTitle>
        <CardDescription className="text-gray-400">
          Daily token consumption analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Input Tokens/Day
            </p>
            <p className="text-2xl font-bold text-white">
              {tokenUsage.inputTokensPerDay.toLocaleString()}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Output Tokens/Day
            </p>
            <p className="text-2xl font-bold text-white">
              {tokenUsage.outputTokensPerDay.toLocaleString()}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Total Tokens/Day
            </p>
            <p className="text-2xl font-bold text-blue-400">
              {tokenUsage.totalTokensPerDay.toLocaleString()}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Cost/Day
            </p>
            <p className="text-2xl font-bold text-green-400">
              ${tokenUsage.tokenCostPerDay.toFixed(2)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Cost Summary Card
function CostSummaryCard({ result }: { result: CalculationResult['result'] }) {
  if (!result) return null

  const { costEstimate } = result

  return (
    <Card className="border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-500/5 overflow-hidden">
      <CardContent className="pt-8">
        <div className="text-center space-y-4">
          <div>
            <p className="text-gray-400 text-sm uppercase tracking-wide mb-2">
              Estimated Monthly Cost
            </p>
            <p className="text-5xl font-bold text-blue-400 flex items-baseline justify-center gap-2">
              <DollarSign className="w-10 h-10" />
              {costEstimate.totalMonthlyEstimate.toFixed(2)}
            </p>
          </div>
          <Separator className="bg-blue-500/20" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Daily Cost</p>
              <p className="text-xl font-semibold text-gray-200">
                ${costEstimate.dailyOperationalCost.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                Setup Cost
              </p>
              <p className="text-xl font-semibold text-gray-200">
                ${costEstimate.creationCost.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Recommendations Card
function RecommendationsCard({ result }: { result: CalculationResult['result'] }) {
  if (!result || !result.recommendations) return null

  return (
    <Card className="border-gray-700 bg-gray-900/50">
      <CardHeader>
        <CardTitle className="text-white">Recommendations</CardTitle>
        <CardDescription className="text-gray-400">
          Optimization suggestions for your setup
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {result.recommendations.map((rec, idx) => (
            <li key={idx} className="flex gap-3">
              <span className="text-blue-500 font-bold flex-shrink-0 mt-0.5">•</span>
              <span className="text-gray-300 text-sm">{rec}</span>
            </li>
          ))}
        </ul>
        <Separator className="bg-gray-700 my-4" />
        <p className="text-gray-400 text-sm leading-relaxed italic">
          {result.summary}
        </p>
      </CardContent>
    </Card>
  )
}

// Results Section
function ResultsSection({ result }: { result: CalculationResult['result'] | null }) {
  if (!result) return null

  return (
    <div className="space-y-6 mt-8">
      <CostSummaryCard result={result} />
      <ArchitectureSummaryCard result={result} />
      <ComponentBreakdownTable result={result} />
      <TokenUsageCard result={result} />
      <RecommendationsCard result={result} />
    </div>
  )
}

// Input Section
function InputSection({
  problemStatement,
  setProblemStatement,
  dailyQueries,
  setDailyQueries,
  modelTier,
  setModelTier,
  includeRAI,
  setIncludeRAI,
  isLoading,
  onCalculate,
  onReset,
}: {
  problemStatement: string
  setProblemStatement: (v: string) => void
  dailyQueries: number
  setDailyQueries: (v: number) => void
  modelTier: string
  setModelTier: (v: string) => void
  includeRAI: boolean
  setIncludeRAI: (v: boolean) => void
  isLoading: boolean
  onCalculate: () => void
  onReset: () => void
}) {
  const charCount = problemStatement.length
  const isValid = charCount >= 20 && charCount <= 500
  const isDisabled = !isValid || isLoading

  const [configOpen, setConfigOpen] = useState(true)

  return (
    <Card className="border-gray-700 bg-gray-900/50">
      <CardHeader>
        <CardTitle className="text-white">Calculate Your Costs</CardTitle>
        <CardDescription className="text-gray-400">
          Describe your agent infrastructure needs
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Problem Statement */}
        <div className="space-y-2">
          <Label htmlFor="problem" className="text-white text-sm font-semibold">
            Problem Statement
          </Label>
          <Textarea
            id="problem"
            placeholder="Describe your project (e.g., 'Build a sales assistant that searches product docs and sends follow-up emails')"
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value.slice(0, 500))}
            className="min-h-24 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500 resize-none"
            disabled={isLoading}
          />
          <div className="flex justify-between items-center">
            <p className="text-xs text-gray-500">
              Minimum 20 characters, maximum 500 characters
            </p>
            <span
              className={cn(
                'text-xs font-medium',
                charCount === 0
                  ? 'text-gray-500'
                  : charCount < 20
                    ? 'text-red-400'
                    : 'text-green-400'
              )}
            >
              {charCount}/500
            </span>
          </div>
        </div>

        {/* Quick Config Panel */}
        <Collapsible open={configOpen} onOpenChange={setConfigOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full py-2 px-3 rounded-lg hover:bg-gray-800 transition-colors group">
            <span className="text-white font-semibold text-sm">Quick Configuration</span>
            {configOpen ? (
              <ChevronUp className="w-4 h-4 text-gray-400 group-hover:text-white" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-white" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            {/* Daily Queries */}
            <div className="space-y-2">
              <Label htmlFor="queries" className="text-white text-sm font-semibold">
                Expected Daily Queries
              </Label>
              <Input
                id="queries"
                type="number"
                min="1"
                max="100000"
                value={dailyQueries}
                onChange={(e) => setDailyQueries(Math.max(1, parseInt(e.target.value) || 0))}
                className="bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500"
                disabled={isLoading}
              />
            </div>

            {/* Model Tier */}
            <div className="space-y-2">
              <Label htmlFor="model" className="text-white text-sm font-semibold">
                Preferred Model Tier
              </Label>
              <Select value={modelTier} onValueChange={setModelTier} disabled={isLoading}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white focus:border-blue-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="gpt5">GPT-5</SelectItem>
                  <SelectItem value="gpt5-mini">GPT-5-Mini</SelectItem>
                  <SelectItem value="gpt5-nano">GPT-5-Nano</SelectItem>
                  <SelectItem value="gpt4-1">GPT-4.1</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* RAI Monitoring */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50">
              <Label htmlFor="rai" className="text-white text-sm font-semibold cursor-pointer">
                Include RAI Monitoring
              </Label>
              <Switch
                id="rai"
                checked={includeRAI}
                onCheckedChange={setIncludeRAI}
                disabled={isLoading}
              />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={onCalculate}
            disabled={isDisabled}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold h-10 transition-colors"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Calculate Estimate'
            )}
          </Button>
          <Button
            onClick={onReset}
            disabled={isLoading}
            variant="outline"
            className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Main Page Component
export default function HomePage() {
  const [problemStatement, setProblemStatement] = useState(
    'Customer support chatbot with 2 knowledge bases, Slack and email integration, 500 daily queries'
  )
  const [dailyQueries, setDailyQueries] = useState(500)
  const [modelTier, setModelTier] = useState('gpt5-mini')
  const [includeRAI, setIncludeRAI] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<CalculationResult['result'] | null>(
    SAMPLE_RESULT.result || null
  )
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = async () => {
    if (problemStatement.length < 20 || problemStatement.length > 500) {
      setError('Problem statement must be between 20 and 500 characters')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: MANAGER_AGENT_ID,
          message: `Calculate infrastructure costs for the following use case:

Problem Statement: ${problemStatement}
Expected Daily Queries: ${dailyQueries}
Preferred Model Tier: ${modelTier}
Include RAI Monitoring: ${includeRAI ? 'Yes' : 'No'}

Please provide:
1. Recommended architecture pattern
2. Detailed cost breakdown by component
3. Token usage estimates
4. Monthly cost estimate
5. Optimization recommendations

Format your response as JSON with this structure:
{
  "status": "success",
  "result": {
    "architecture": {
      "pattern": "string",
      "agentCount": number,
      "knowledgeBaseCount": number,
      "toolIntegrationCount": number,
      "description": "string"
    },
    "costEstimate": {
      "creationCost": number,
      "dailyOperationalCost": number,
      "monthlyOperationalCost": number,
      "totalMonthlyEstimate": number,
      "breakdown": [
        {
          "component": "string",
          "quantity": number,
          "unitPrice": number,
          "subtotal": number
        }
      ]
    },
    "tokenUsage": {
      "inputTokensPerDay": number,
      "outputTokensPerDay": number,
      "totalTokensPerDay": number,
      "tokenCostPerDay": number
    },
    "recommendations": ["string"],
    "summary": "string"
  }
}`,
        }),
      })

      const data = (await response.json()) as ApiResponse

      if (data.success && data.response?.result) {
        setResults(data.response.result)
      } else {
        setError(
          data.response?.message ||
            'Failed to calculate costs. Please try again.'
        )
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Network error. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setProblemStatement('')
    setDailyQueries(100)
    setModelTier('gpt5-mini')
    setIncludeRAI(false)
    setResults(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <Header />

        {/* Input Section */}
        <InputSection
          problemStatement={problemStatement}
          setProblemStatement={setProblemStatement}
          dailyQueries={dailyQueries}
          setDailyQueries={setDailyQueries}
          modelTier={modelTier}
          setModelTier={setModelTier}
          includeRAI={includeRAI}
          setIncludeRAI={setIncludeRAI}
          isLoading={isLoading}
          onCalculate={handleCalculate}
          onReset={handleReset}
        />

        {/* Loading State */}
        {isLoading && <LoadingSpinner />}

        {/* Error Display */}
        {error && <ErrorDisplay message={error} />}

        {/* Results Section */}
        {!isLoading && <ResultsSection result={results} />}
      </div>
    </div>
  )
}
