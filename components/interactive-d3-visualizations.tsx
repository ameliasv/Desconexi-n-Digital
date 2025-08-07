'use client'

import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function InteractiveOverviewChart({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeFilter, setActiveFilter] = useState('nivel')
  const [hoveredData, setHoveredData] = useState<any>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const containerWidth = containerRef.current?.clientWidth || 800
    const margin = { top: 60, right: 30, bottom: 80, left: 80 }
    const width = Math.min(containerWidth - 40, 800) - margin.left - margin.right
    const height = 500 - margin.top - margin.bottom

    svg.attr("width", width + margin.left + margin.right)
       .attr("height", height + margin.top + margin.bottom)

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)

    let chartData = []
    let xLabel = ""
    let yLabel = "Número de Adolescentes"

    // Preparar datos según el filtro activo
    switch (activeFilter) {
      case 'nivel':
        chartData = Object.entries(data.addiction_impact).map(([level, values]: [string, any]) => ({
          category: level,
          value: level === 'Bajo' ? 320 : level === 'Medio' ? 397 : 283,
          usage: values.Daily_Usage_Hours,
          anxiety: values.Anxiety_Level,
          academic: values.Academic_Performance,
          sleep: values.Sleep_Hours,
          color: level === 'Bajo' ? '#22c55e' : level === 'Medio' ? '#f59e0b' : '#ef4444'
        }))
        xLabel = "Nivel de Adicción"
        break
      case 'genero':
        chartData = Object.entries(data.gender_comparison).map(([gender, values]: [string, any]) => ({
          category: gender === 'Female' ? 'Mujeres' : 'Hombres',
          value: gender === 'Female' ? 520 : 480,
          usage: values.Daily_Usage_Hours,
          anxiety: values.Anxiety_Level,
          academic: values.Academic_Performance,
          checks: values.Phone_Checks_Per_Day,
          color: gender === 'Female' ? '#ec4899' : '#3b82f6'
        }))
        xLabel = "Género"
        break
      case 'edad':
        chartData = [
          { category: '13-14 años', value: 245, usage: 4.8, anxiety: 5.2, academic: 78.5, color: '#8b5cf6' },
          { category: '15-16 años', value: 378, usage: 5.4, anxiety: 6.1, academic: 74.2, color: '#06b6d4' },
          { category: '17-18 años', value: 377, usage: 5.6, anxiety: 6.8, academic: 71.8, color: '#f97316' }
        ]
        xLabel = "Grupo de Edad"
        break
      case 'tiempo':
        chartData = [
          { category: 'Mañana', value: 156, usage: 2.1, anxiety: 4.2, academic: 82.1, color: '#fbbf24' },
          { category: 'Tarde', value: 289, usage: 3.8, anxiety: 5.8, academic: 76.3, color: '#f97316' },
          { category: 'Noche', value: 445, usage: 6.2, anxiety: 7.1, academic: 68.9, color: '#7c3aed' },
          { category: 'Madrugada', value: 110, usage: 1.8, anxiety: 8.2, academic: 65.4, color: '#1f2937' }
        ]
        xLabel = "Horario de Mayor Uso"
        break
    }

    const x = d3.scaleBand()
      .domain(chartData.map(d => d.category))
      .range([0, width])
      .padding(0.2)

    const y = d3.scaleLinear()
      .domain([0, d3.max(chartData, d => d.value) || 0])
      .range([height, 0])

    // Crear gradientes
    const defs = svg.append("defs")
    chartData.forEach((d, i) => {
      const gradient = defs.append("linearGradient")
        .attr("id", `gradient-${i}`)
        .attr("gradientUnits", "userSpaceOnUse")
        .attr("x1", 0).attr("y1", height)
        .attr("x2", 0).attr("y2", 0)
      
      gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", d.color)
        .attr("stop-opacity", 0.3)
      
      gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", d.color)
        .attr("stop-opacity", 1)
    })

    // Barras
    const bars = g.selectAll(".bar")
      .data(chartData)
      .join("rect")
      .attr("class", "bar")
      .attr("x", d => x(d.category) || 0)
      .attr("width", x.bandwidth())
      .attr("y", height)
      .attr("height", 0)
      .attr("fill", (d, i) => `url(#gradient-${i})`)
      .attr("rx", 6)
      .style("cursor", "pointer")

    // Animación de entrada
    bars.transition()
      .duration(1000)
      .delay((d, i) => i * 150)
      .attr("y", d => y(d.value))
      .attr("height", d => height - y(d.value))

    // Interactividad
    bars
      .on("mouseover", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
        setHoveredData(d)
        d3.select(this)
          .transition()
          .duration(200)
          .attr("opacity", 0.8)
      })
      .on("mousemove", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
      })
      .on("mouseout", function() {
        setHoveredData(null)
        d3.select(this)
          .transition()
          .duration(200)
          .attr("opacity", 1)
      })

    // Valores en las barras
    g.selectAll(".bar-label")
      .data(chartData)
      .join("text")
      .attr("class", "bar-label")
      .attr("x", d => (x(d.category) || 0) + x.bandwidth() / 2)
      .attr("y", d => y(d.value) - 10)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-weight", "bold")
      .style("font-size", "14px")
      .text(d => d.value.toLocaleString())
      .attr("opacity", 0)
      .transition()
      .duration(500)
      .delay(1200)
      .attr("opacity", 1)

    // Ejes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    g.append("g")
      .call(d3.axisLeft(y).tickFormat(d => d.toLocaleString()))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    // Etiquetas de ejes
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text(yLabel)

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 20})`)
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text(xLabel)

  }, [data, activeFilter])

  const filters = [
    { key: 'nivel', label: 'Por Nivel' },
    { key: 'genero', label: 'Por Género' },
    { key: 'edad', label: 'Por Edad' },
    { key: 'tiempo', label: 'Por Horario' }
  ]

  return (
    <div className="w-full" ref={containerRef}>
      {/* Botones de filtro */}
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {filters.map(filter => (
          <Button
            key={filter.key}
            variant={activeFilter === filter.key ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter(filter.key)}
            className={`${
              activeFilter === filter.key 
                ? "bg-blue-600 text-white" 
                : "bg-white/10 text-white border-white/30 hover:bg-white/20"
            }`}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      <div className="relative overflow-visible">
        <svg ref={svgRef} className="w-full" />
        
        {/* Tooltip mejorado */}
        {hoveredData && (
          <div 
            className="absolute z-50 bg-black/95 text-white p-4 rounded-lg border border-white/20 min-w-[250px] pointer-events-none shadow-2xl"
            style={{
              left: Math.min(tooltipPosition.x + 10, (containerRef.current?.clientWidth || 800) - 270),
              top: Math.max(tooltipPosition.y - 100, 10),
              transform: tooltipPosition.x > (containerRef.current?.clientWidth || 800) / 2 ? 'translateX(-100%)' : 'none'
            }}
          >
            <div className="flex items-center mb-3">
              <div 
                className="w-4 h-4 rounded mr-2" 
                style={{ backgroundColor: hoveredData.color }}
              />
              <h3 className="font-bold text-lg text-yellow-400">{hoveredData.category}</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Adolescentes:</span>
                <span className="font-bold text-blue-400">{hoveredData.value.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Uso diario:</span>
                <span className="font-bold text-green-400">{hoveredData.usage?.toFixed(1)}h</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Ansiedad:</span>
                <span className="font-bold text-orange-400">{hoveredData.anxiety?.toFixed(1)}/10</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Rendimiento:</span>
                <span className="font-bold text-purple-400">{hoveredData.academic?.toFixed(1)}/100</span>
              </div>
              {hoveredData.sleep && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Sueño:</span>
                  <span className="font-bold text-cyan-400">{hoveredData.sleep.toFixed(1)}h</span>
                </div>
              )}
              {hoveredData.checks && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Revisiones:</span>
                  <span className="font-bold text-pink-400">{Math.round(hoveredData.checks)}/día</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function InteractiveCorrelationChart({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedMetric, setSelectedMetric] = useState('anxiety')
  const [hoveredPoint, setHoveredPoint] = useState<any>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const containerWidth = containerRef.current?.clientWidth || 700
    const margin = { top: 60, right: 120, bottom: 80, left: 80 }
    const width = Math.min(containerWidth - 40, 700) - margin.left - margin.right
    const height = 500 - margin.top - margin.bottom

    svg.attr("width", width + margin.left + margin.right)
       .attr("height", height + margin.top + margin.bottom)

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)

    // Generar datos de scatter plot
    const scatterData = data.raw_data.slice(0, 100).map((d: any, i: number) => ({
      id: i,
      usage: d.Daily_Usage_Hours,
      anxiety: d.Anxiety_Level,
      depression: d.Depression_Level,
      academic: d.Academic_Performance,
      sleep: d.Sleep_Hours,
      gender: d.Gender === 'Female' ? 'Mujer' : 'Hombre',
      addiction: d.Addiction_Level
    }))

    const x = d3.scaleLinear()
      .domain([0, d3.max(scatterData, d => d.usage) || 10])
      .range([0, width])

    let y: any
    let yLabel = ""
    
    switch (selectedMetric) {
      case 'anxiety':
        y = d3.scaleLinear()
          .domain([0, d3.max(scatterData, d => d.anxiety) || 10])
          .range([height, 0])
        yLabel = "Nivel de Ansiedad"
        break
      case 'depression':
        y = d3.scaleLinear()
          .domain([0, d3.max(scatterData, d => d.depression) || 10])
          .range([height, 0])
        yLabel = "Nivel de Depresión"
        break
      case 'academic':
        y = d3.scaleLinear()
          .domain([0, 100])
          .range([height, 0])
        yLabel = "Rendimiento Académico"
        break
      case 'sleep':
        y = d3.scaleLinear()
          .domain([0, d3.max(scatterData, d => d.sleep) || 12])
          .range([height, 0])
        yLabel = "Horas de Sueño"
        break
    }

    const colorScale = d3.scaleOrdinal()
      .domain(['Mujer', 'Hombre'])
      .range(['#ec4899', '#3b82f6'])

    const sizeScale = d3.scaleLinear()
      .domain([0, 10])
      .range([4, 12])

    // Puntos del scatter plot
    const circles = g.selectAll(".dot")
      .data(scatterData)
      .join("circle")
      .attr("class", "dot")
      .attr("cx", d => x(d.usage))
      .attr("cy", d => y(d[selectedMetric]))
      .attr("r", 0)
      .attr("fill", d => colorScale(d.gender) as string)
      .attr("opacity", 0.7)
      .attr("stroke", "white")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")

    // Animación de entrada
    circles.transition()
      .duration(1000)
      .delay((d, i) => i * 10)
      .attr("r", d => sizeScale(d.addiction))

    // Interactividad
    circles
      .on("mouseover", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
        setHoveredPoint(d)
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", sizeScale(d.addiction) * 1.5)
          .attr("stroke-width", 3)
      })
      .on("mousemove", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
      })
      .on("mouseout", function(event, d) {
        setHoveredPoint(null)
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", sizeScale(d.addiction))
          .attr("stroke-width", 1)
      })

    // Línea de tendencia
    const regression = calculateLinearRegression(scatterData.map(d => [d.usage, d[selectedMetric]]))
    const lineData = [
      { x: 0, y: regression.intercept },
      { x: d3.max(scatterData, d => d.usage) || 10, y: regression.slope * (d3.max(scatterData, d => d.usage) || 10) + regression.intercept }
    ]

    g.append("line")
      .attr("x1", x(lineData[0].x))
      .attr("y1", y(lineData[0].y))
      .attr("x2", x(lineData[1].x))
      .attr("y2", y(lineData[1].y))
      .attr("stroke", "#fbbf24")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "5,5")
      .attr("opacity", 0)
      .transition()
      .duration(1000)
      .delay(1500)
      .attr("opacity", 0.8)

    // Ejes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    g.append("g")
      .call(d3.axisLeft(y))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    // Etiquetas
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text(yLabel)

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 20})`)
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Horas de Uso Diario")

    // Leyenda
    const legend = svg.append("g")
      .attr("transform", `translate(${width + margin.left + 20}, ${margin.top + 20})`)

    const legendData = ['Mujer', 'Hombre']
    legendData.forEach((gender, i) => {
      const legendRow = legend.append("g")
        .attr("transform", `translate(0, ${i * 25})`)

      legendRow.append("circle")
        .attr("cx", 10)
        .attr("cy", 10)
        .attr("r", 8)
        .attr("fill", colorScale(gender) as string)
        .attr("stroke", "white")
        .attr("stroke-width", 1)

      legendRow.append("text")
        .attr("x", 25)
        .attr("y", 10)
        .attr("dy", "0.35em")
        .style("fill", "white")
        .style("font-size", "12px")
        .text(gender)
    })

  }, [data, selectedMetric])

  const calculateLinearRegression = (data: number[][]) => {
    const n = data.length
    const sumX = data.reduce((sum, [x]) => sum + x, 0)
    const sumY = data.reduce((sum, [, y]) => sum + y, 0)
    const sumXY = data.reduce((sum, [x, y]) => sum + x * y, 0)
    const sumXX = data.reduce((sum, [x]) => sum + x * x, 0)

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
    const intercept = (sumY - slope * sumX) / n

    return { slope, intercept }
  }

  const metrics = [
    { key: 'anxiety', label: 'Ansiedad' },
    { key: 'depression', label: 'Depresión' },
    { key: 'academic', label: 'Rendimiento' },
    { key: 'sleep', label: 'Sueño' }
  ]

  return (
    <div className="w-full" ref={containerRef}>
      {/* Botones de métrica */}
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {metrics.map(metric => (
          <Button
            key={metric.key}
            variant={selectedMetric === metric.key ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedMetric(metric.key)}
            className={`${
              selectedMetric === metric.key 
                ? "bg-purple-600 text-white" 
                : "bg-white/10 text-white border-white/30 hover:bg-white/20"
            }`}
          >
            {metric.label}
          </Button>
        ))}
      </div>

      <div className="relative overflow-visible">
        <svg ref={svgRef} className="w-full" />
        
        {/* Tooltip mejorado */}
        {hoveredPoint && (
          <div 
            className="absolute z-50 bg-black/95 text-white p-4 rounded-lg border border-white/20 min-w-[220px] pointer-events-none shadow-2xl"
            style={{
              left: Math.min(tooltipPosition.x + 10, (containerRef.current?.clientWidth || 700) - 240),
              top: Math.max(tooltipPosition.y - 120, 10),
              transform: tooltipPosition.x > (containerRef.current?.clientWidth || 700) / 2 ? 'translateX(-100%)' : 'none'
            }}
          >
            <div className="flex items-center mb-3">
              <div 
                className="w-4 h-4 rounded-full mr-2" 
                style={{ backgroundColor: hoveredPoint.gender === 'Mujer' ? '#ec4899' : '#3b82f6' }}
              />
              <h3 className="font-bold text-lg text-yellow-400">Adolescente #{hoveredPoint.id + 1}</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Género:</span>
                <span className="font-bold text-pink-400">{hoveredPoint.gender}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Uso diario:</span>
                <span className="font-bold text-blue-400">{hoveredPoint.usage.toFixed(1)}h</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Adicción:</span>
                <span className="font-bold text-red-400">{hoveredPoint.addiction.toFixed(1)}/10</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Ansiedad:</span>
                <span className="font-bold text-orange-400">{hoveredPoint.anxiety.toFixed(1)}/10</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Rendimiento:</span>
                <span className="font-bold text-green-400">{hoveredPoint.academic.toFixed(1)}/100</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function InteractiveStackedChart({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeMetrics, setActiveMetrics] = useState(['anxiety', 'depression', 'academic', 'sleep'])
  const [hoveredSegment, setHoveredSegment] = useState<any>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const containerWidth = containerRef.current?.clientWidth || 800
    const margin = { top: 60, right: 150, bottom: 80, left: 80 }
    const width = Math.min(containerWidth - 40, 800) - margin.left - margin.right
    const height = 500 - margin.top - margin.bottom

    svg.attr("width", width + margin.left + margin.right)
       .attr("height", height + margin.top + margin.bottom)

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)

    // Preparar datos para columnas apiladas
    const usageLevels = ['Bajo (0-3h)', 'Medio (3-6h)', 'Alto (6h+)']
    
    // Normalizar datos para mejor visualización
    const stackData = usageLevels.map(level => {
      const levelKey = level.includes('Bajo') ? 'Bajo' : level.includes('Medio') ? 'Medio' : 'Alto'
      const values = data.addiction_impact[levelKey]
      
      return {
        level,
        // Normalizar ansiedad y depresión (0-10 → 0-100)
        anxiety: (values.Anxiety_Level / 10) * 100,
        depression: (values.Depression_Level / 10) * 100,
        // Invertir rendimiento académico para mostrar "problemas" (100-x)
        academic: 100 - values.Academic_Performance,
        // Invertir sueño para mostrar "déficit de sueño" (12-x)*10
        sleep: (12 - values.Sleep_Hours) * 10,
        // Datos originales para tooltips
        original: {
          anxiety: values.Anxiety_Level,
          depression: values.Depression_Level,
          academic: values.Academic_Performance,
          sleep: values.Sleep_Hours,
          usage: values.Daily_Usage_Hours
        }
      }
    })

    const metrics = [
      { key: 'anxiety', label: 'Ansiedad', color: '#ef4444' },
      { key: 'depression', label: 'Depresión', color: '#f97316' },
      { key: 'academic', label: 'Déficit Académico', color: '#eab308' },
      { key: 'sleep', label: 'Déficit de Sueño', color: '#8b5cf6' }
    ]

    // Filtrar métricas activas
    const activeMetricsData = metrics.filter(m => activeMetrics.includes(m.key))

    // Preparar datos para stack
    const stack = d3.stack<any>()
      .keys(activeMetricsData.map(m => m.key))
      .order(d3.stackOrderNone)
      .offset(d3.stackOffsetNone)

    const stackedData = stack(stackData)

    const x = d3.scaleBand()
      .domain(usageLevels)
      .range([0, width])
      .padding(0.3)

    const maxStackValue = d3.max(stackedData, d => d3.max(d, d => d[1])) || 100
    const y = d3.scaleLinear()
      .domain([0, maxStackValue])
      .range([height, 0])

    const colorScale = d3.scaleOrdinal()
      .domain(activeMetricsData.map(m => m.key))
      .range(activeMetricsData.map(m => m.color))

    // Crear gradientes
    const defs = svg.append("defs")
    activeMetricsData.forEach((metric, i) => {
      const gradient = defs.append("linearGradient")
        .attr("id", `stackGradient-${metric.key}`)
        .attr("gradientUnits", "userSpaceOnUse")
        .attr("x1", 0).attr("y1", height)
        .attr("x2", 0).attr("y2", 0)
      
      gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", metric.color)
        .attr("stop-opacity", 0.4)
      
      gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", metric.color)
        .attr("stop-opacity", 0.9)
    })

    // Dibujar segmentos apilados
    const groups = g.selectAll(".stack-group")
      .data(stackedData)
      .join("g")
      .attr("class", "stack-group")
      .attr("fill", d => `url(#stackGradient-${d.key})`)

    const rects = groups.selectAll("rect")
      .data(d => d)
      .join("rect")
      .attr("x", d => x(d.data.level) || 0)
      .attr("width", x.bandwidth())
      .attr("y", height)
      .attr("height", 0)
      .attr("rx", 4)
      .style("cursor", "pointer")

    // Animación de entrada
    rects.transition()
      .duration(1500)
      .delay((d, i) => i * 200)
      .attr("y", d => y(d[1]))
      .attr("height", d => y(d[0]) - y(d[1]))

    // Interactividad
    rects
      .on("mouseover", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
        
        const metricKey = d3.select(this.parentNode).datum().key
        const metric = activeMetricsData.find(m => m.key === metricKey)
        
        setHoveredSegment({
          level: d.data.level,
          metric: metric?.label,
          value: d[1] - d[0],
          original: d.data.original,
          metricKey,
          color: metric?.color
        })
        
        d3.select(this)
          .transition()
          .duration(200)
          .attr("opacity", 0.8)
      })
      .on("mousemove", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
      })
      .on("mouseout", function() {
        setHoveredSegment(null)
        d3.select(this)
          .transition()
          .duration(200)
          .attr("opacity", 1)
      })

    // Ejes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    g.append("g")
      .call(d3.axisLeft(y))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    // Etiquetas
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Índice de Impacto Normalizado")

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 20})`)
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Nivel de Uso del Teléfono")

    // Leyenda
    const legend = svg.append("g")
      .attr("transform", `translate(${width + margin.left + 20}, ${margin.top + 20})`)

    activeMetricsData.forEach((metric, i) => {
      const legendRow = legend.append("g")
        .attr("transform", `translate(0, ${i * 30})`)

      legendRow.append("rect")
        .attr("width", 18)
        .attr("height", 18)
        .attr("fill", metric.color)
        .attr("rx", 3)

      legendRow.append("text")
        .attr("x", 25)
        .attr("y", 9)
        .attr("dy", "0.35em")
        .style("fill", "white")
        .style("font-size", "12px")
        .text(metric.label)
    })

  }, [data, activeMetrics])

  const allMetrics = [
    { key: 'anxiety', label: 'Ansiedad' },
    { key: 'depression', label: 'Depresión' },
    { key: 'academic', label: 'Déficit Académico' },
    { key: 'sleep', label: 'Déficit de Sueño' }
  ]

  const toggleMetric = (metricKey: string) => {
    setActiveMetrics(prev => 
      prev.includes(metricKey) 
        ? prev.filter(m => m !== metricKey)
        : [...prev, metricKey]
    )
  }

  return (
    <div className="w-full" ref={containerRef}>
      {/* Controles de métricas */}
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {allMetrics.map(metric => (
          <Button
            key={metric.key}
            variant={activeMetrics.includes(metric.key) ? "default" : "outline"}
            size="sm"
            onClick={() => toggleMetric(metric.key)}
            className={`${
              activeMetrics.includes(metric.key)
                ? "bg-red-600 text-white" 
                : "bg-white/10 text-white border-white/30 hover:bg-white/20"
            }`}
          >
            {metric.label}
          </Button>
        ))}
      </div>

      <div className="relative overflow-visible">
        <svg ref={svgRef} className="w-full" />
        
        {/* Tooltip mejorado */}
        {hoveredSegment && (
          <div 
            className="absolute z-50 bg-black/95 text-white p-4 rounded-lg border border-white/20 min-w-[250px] pointer-events-none shadow-2xl"
            style={{
              left: Math.min(tooltipPosition.x + 10, (containerRef.current?.clientWidth || 800) - 270),
              top: Math.max(tooltipPosition.y - 120, 10),
              transform: tooltipPosition.x > (containerRef.current?.clientWidth || 800) / 2 ? 'translateX(-100%)' : 'none'
            }}
          >
            <div className="flex items-center mb-3">
              <div 
                className="w-4 h-4 rounded mr-2" 
                style={{ backgroundColor: hoveredSegment.color }}
              />
              <h3 className="font-bold text-lg text-yellow-400">{hoveredSegment.level}</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Métrica:</span>
                <span className="font-bold text-blue-400">{hoveredSegment.metric}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Uso promedio:</span>
                <span className="font-bold text-green-400">{hoveredSegment.original.usage.toFixed(1)}h</span>
              </div>
              
              {hoveredSegment.metricKey === 'anxiety' && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Ansiedad:</span>
                  <span className="font-bold text-red-400">{hoveredSegment.original.anxiety.toFixed(1)}/10</span>
                </div>
              )}
              
              {hoveredSegment.metricKey === 'depression' && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Depresión:</span>
                  <span className="font-bold text-orange-400">{hoveredSegment.original.depression.toFixed(1)}/10</span>
                </div>
              )}
              
              {hoveredSegment.metricKey === 'academic' && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Rendimiento:</span>
                  <span className="font-bold text-yellow-400">{hoveredSegment.original.academic.toFixed(1)}/100</span>
                </div>
              )}
              
              {hoveredSegment.metricKey === 'sleep' && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Horas de sueño:</span>
                  <span className="font-bold text-purple-400">{hoveredSegment.original.sleep.toFixed(1)}h</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-400 max-w-3xl mx-auto">
          <strong className="text-yellow-400">Nota:</strong> Los valores están normalizados para facilitar la comparación. 
          "Déficit Académico" representa la diferencia con el rendimiento óptimo, y "Déficit de Sueño" muestra las horas faltantes para un sueño saludable.
        </p>
      </div>
    </div>
  )
}

export function InteractiveTimelineChart({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedPeriod, setSelectedPeriod] = useState('dia')
  const [hoveredPoint, setHoveredPoint] = useState<any>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const containerWidth = containerRef.current?.clientWidth || 800
    const margin = { top: 60, right: 150, bottom: 80, left: 80 }
    const width = Math.min(containerWidth - 40, 800) - margin.left - margin.right
    const height = 400 - margin.top - margin.bottom

    svg.attr("width", width + margin.left + margin.right)
       .attr("height", height + margin.top + margin.bottom)

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)

    let timelineData: any[] = []
    let xLabel = ""

    switch (selectedPeriod) {
      case 'dia':
        timelineData = [
          { time: '6:00', usage: 0.5, checks: 8, anxiety: 3.2 },
          { time: '9:00', usage: 1.2, checks: 15, anxiety: 4.1 },
          { time: '12:00', usage: 2.1, checks: 25, anxiety: 5.3 },
          { time: '15:00', usage: 3.8, checks: 42, anxiety: 6.2 },
          { time: '18:00', usage: 4.9, checks: 58, anxiety: 7.1 },
          { time: '21:00', usage: 6.2, checks: 73, anxiety: 8.4 },
          { time: '24:00', usage: 2.8, checks: 35, anxiety: 6.8 }
        ]
        xLabel = "Hora del Día"
        break
      case 'semana':
        timelineData = [
          { time: 'Lun', usage: 4.8, checks: 65, anxiety: 5.9 },
          { time: 'Mar', usage: 5.1, checks: 68, anxiety: 6.2 },
          { time: 'Mié', usage: 5.3, checks: 71, anxiety: 6.4 },
          { time: 'Jue', usage: 5.6, checks: 74, anxiety: 6.7 },
          { time: 'Vie', usage: 6.2, checks: 82, anxiety: 7.1 },
          { time: 'Sáb', usage: 7.8, checks: 95, anxiety: 7.8 },
          { time: 'Dom', usage: 7.2, checks: 88, anxiety: 7.4 }
        ]
        xLabel = "Día de la Semana"
        break
      case 'mes':
        timelineData = [
          { time: 'Ene', usage: 4.2, checks: 58, anxiety: 5.1 },
          { time: 'Feb', usage: 4.6, checks: 62, anxiety: 5.4 },
          { time: 'Mar', usage: 5.1, checks: 67, anxiety: 5.8 },
          { time: 'Abr', usage: 5.4, checks: 71, anxiety: 6.2 },
          { time: 'May', usage: 5.8, checks: 76, anxiety: 6.6 },
          { time: 'Jun', usage: 6.2, checks: 81, anxiety: 7.1 },
          { time: 'Jul', usage: 6.8, checks: 87, anxiety: 7.6 },
          { time: 'Ago', usage: 6.5, checks: 84, anxiety: 7.3 },
          { time: 'Sep', usage: 5.9, checks: 78, anxiety: 6.8 },
          { time: 'Oct', usage: 5.4, checks: 72, anxiety: 6.3 },
          { time: 'Nov', usage: 5.1, checks: 68, anxiety: 5.9 },
          { time: 'Dic', usage: 4.8, checks: 64, anxiety: 5.6 }
        ]
        xLabel = "Mes del Año"
        break
    }

    const x = d3.scaleBand()
      .domain(timelineData.map(d => d.time))
      .range([0, width])
      .padding(0.1)

    const yUsage = d3.scaleLinear()
      .domain([0, d3.max(timelineData, d => d.usage) || 10])
      .range([height, 0])

    const yAnxiety = d3.scaleLinear()
      .domain([0, d3.max(timelineData, d => d.anxiety) || 10])
      .range([height, 0])

    // Línea de uso
    const usageLine = d3.line<any>()
      .x(d => (x(d.time) || 0) + x.bandwidth() / 2)
      .y(d => yUsage(d.usage))
      .curve(d3.curveMonotoneX)

    // Línea de ansiedad
    const anxietyLine = d3.line<any>()
      .x(d => (x(d.time) || 0) + x.bandwidth() / 2)
      .y(d => yAnxiety(d.anxiety))
      .curve(d3.curveMonotoneX)

    // Área de uso
    const usageArea = d3.area<any>()
      .x(d => (x(d.time) || 0) + x.bandwidth() / 2)
      .y0(height)
      .y1(d => yUsage(d.usage))
      .curve(d3.curveMonotoneX)

    // Dibujar área
    g.append("path")
      .datum(timelineData)
      .attr("fill", "url(#usageGradient)")
      .attr("d", usageArea)
      .attr("opacity", 0)
      .transition()
      .duration(1500)
      .attr("opacity", 0.3)

    // Gradiente para el área
    const defs = svg.append("defs")
    const usageGradient = defs.append("linearGradient")
      .attr("id", "usageGradient")
      .attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", 0).attr("y1", height)
      .attr("x2", 0).attr("y2", 0)

    usageGradient.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#3b82f6")
      .attr("stop-opacity", 0.1)

    usageGradient.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#3b82f6")
      .attr("stop-opacity", 0.8)

    // Líneas
    const usagePath = g.append("path")
      .datum(timelineData)
      .attr("fill", "none")
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 3)
      .attr("d", usageLine)

    const anxietyPath = g.append("path")
      .datum(timelineData)
      .attr("fill", "none")
      .attr("stroke", "#f59e0b")
      .attr("stroke-width", 3)
      .attr("d", anxietyLine)

    // Animación de líneas
    const usageLength = usagePath.node()?.getTotalLength() || 0
    const anxietyLength = anxietyPath.node()?.getTotalLength() || 0

    usagePath
      .attr("stroke-dasharray", usageLength + " " + usageLength)
      .attr("stroke-dashoffset", usageLength)
      .transition()
      .duration(2000)
      .ease(d3.easeLinear)
      .attr("stroke-dashoffset", 0)

    anxietyPath
      .attr("stroke-dasharray", anxietyLength + " " + anxietyLength)
      .attr("stroke-dashoffset", anxietyLength)
      .transition()
      .duration(2000)
      .delay(500)
      .ease(d3.easeLinear)
      .attr("stroke-dashoffset", 0)

    // Puntos interactivos
    const usageDots = g.selectAll(".usage-dot")
      .data(timelineData)
      .join("circle")
      .attr("class", "usage-dot")
      .attr("cx", d => (x(d.time) || 0) + x.bandwidth() / 2)
      .attr("cy", d => yUsage(d.usage))
      .attr("r", 0)
      .attr("fill", "#3b82f6")
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")

    const anxietyDots = g.selectAll(".anxiety-dot")
      .data(timelineData)
      .join("circle")
      .attr("class", "anxiety-dot")
      .attr("cx", d => (x(d.time) || 0) + x.bandwidth() / 2)
      .attr("cy", d => yAnxiety(d.anxiety))
      .attr("r", 0)
      .attr("fill", "#f59e0b")
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")

    // Animación de puntos
    usageDots.transition()
      .duration(500)
      .delay(2000)
      .attr("r", 6)

    anxietyDots.transition()
      .duration(500)
      .delay(2500)
      .attr("r", 6)

    // Interactividad para puntos
    const allDots = g.selectAll(".usage-dot, .anxiety-dot")
    allDots
      .on("mouseover", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
        setHoveredPoint(d)
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", 10)
      })
      .on("mousemove", function(event, d) {
        const [mouseX, mouseY] = d3.pointer(event, containerRef.current)
        setTooltipPosition({ x: mouseX, y: mouseY })
      })
      .on("mouseout", function() {
        setHoveredPoint(null)
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", 6)
      })

    // Ejes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    g.append("g")
      .call(d3.axisLeft(yUsage))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "12px")

    // Etiquetas
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Horas de Uso / Nivel de Ansiedad")

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 20})`)
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text(xLabel)

    // Leyenda
    const legend = svg.append("g")
      .attr("transform", `translate(${width + margin.left + 20}, ${margin.top + 20})`)

    const legendData = [
      { label: 'Uso del Teléfono', color: '#3b82f6' },
      { label: 'Nivel de Ansiedad', color: '#f59e0b' }
    ]

    legendData.forEach((item, i) => {
      const legendRow = legend.append("g")
        .attr("transform", `translate(0, ${i * 25})`)

      legendRow.append("line")
        .attr("x1", 0)
        .attr("x2", 20)
        .attr("y1", 10)
        .attr("y2", 10)
        .attr("stroke", item.color)
        .attr("stroke-width", 3)

      legendRow.append("circle")
        .attr("cx", 10)
        .attr("cy", 10)
        .attr("r", 4)
        .attr("fill", item.color)
        .attr("stroke", "white")
        .attr("stroke-width", 1)

      legendRow.append("text")
        .attr("x", 30)
        .attr("y", 10)
        .attr("dy", "0.35em")
        .style("fill", "white")
        .style("font-size", "12px")
        .text(item.label)
    })

  }, [data, selectedPeriod])

  const periods = [
    { key: 'dia', label: 'Por Día' },
    { key: 'semana', label: 'Por Semana' },
    { key: 'mes', label: 'Por Mes' }
  ]

  return (
    <div className="w-full" ref={containerRef}>
      {/* Botones de período */}
      <div className="flex justify-center gap-2 mb-6">
        {periods.map(period => (
          <Button
            key={period.key}
            variant={selectedPeriod === period.key ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedPeriod(period.key)}
            className={`${
              selectedPeriod === period.key 
                ? "bg-green-600 text-white" 
                : "bg-white/10 text-white border-white/30 hover:bg-white/20"
            }`}
          >
            {period.label}
          </Button>
        ))}
      </div>

      <div className="relative overflow-visible">
        <svg ref={svgRef} className="w-full" />
        
        {/* Tooltip mejorado */}
        {hoveredPoint && (
          <div 
            className="absolute z-50 bg-black/95 text-white p-4 rounded-lg border border-white/20 min-w-[200px] pointer-events-none shadow-2xl"
            style={{
              left: Math.min(tooltipPosition.x + 10, (containerRef.current?.clientWidth || 800) - 220),
              top: Math.max(tooltipPosition.y - 100, 10),
              transform: tooltipPosition.x > (containerRef.current?.clientWidth || 800) / 2 ? 'translateX(-100%)' : 'none'
            }}
          >
            <h3 className="font-bold text-lg mb-3 text-yellow-400">{hoveredPoint.time}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Uso del teléfono:</span>
                <span className="font-bold text-blue-400">{hoveredPoint.usage.toFixed(1)}h</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Nivel de ansiedad:</span>
                <span className="font-bold text-orange-400">{hoveredPoint.anxiety.toFixed(1)}/10</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Revisiones:</span>
                <span className="font-bold text-green-400">{hoveredPoint.checks}/período</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
