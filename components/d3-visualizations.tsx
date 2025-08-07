'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

export function HeroVisualization({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const width = 800
    const height = 400
    
    svg.attr("width", width).attr("height", height)

    // Crear partículas flotantes representando teléfonos
    const particles = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5,
      size: Math.random() * 6 + 3,
      opacity: Math.random() * 0.8 + 0.2
    }))

    const particleGroup = svg.append("g")

    function animate() {
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        
        if (p.x < 0 || p.x > width) p.vx *= -1
        if (p.y < 0 || p.y > height) p.vy *= -1
      })

      particleGroup.selectAll("circle")
        .data(particles)
        .join("circle")
        .attr("cx", d => d.x)
        .attr("cy", d => d.y)
        .attr("r", d => d.size)
        .attr("fill", (_, i) => d3.interpolateViridis(i / particles.length))
        .attr("opacity", d => d.opacity)

      requestAnimationFrame(animate)
    }

    animate()

    // Agregar título
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", 30)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text("Conectividad Digital Adolescente")

  }, [data])

  return <svg ref={svgRef} className="w-full h-full" />
}

export function ProblemVisualization({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const margin = { top: 60, right: 30, bottom: 60, left: 70 }
    const width = 800 - margin.left - margin.right
    const height = 400 - margin.top - margin.bottom

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)

    // Datos para el gráfico de barras
    const addictionData = Object.entries(data.addiction_impact).map(([level, values]: [string, any]) => ({
      level,
      usage: values.Daily_Usage_Hours,
      anxiety: values.Anxiety_Level,
      academic: values.Academic_Performance
    }))

    const x = d3.scaleBand()
      .domain(addictionData.map(d => d.level))
      .range([0, width])
      .padding(0.2)

    const y = d3.scaleLinear()
      .domain([0, d3.max(addictionData, d => d.usage) || 0])
      .range([height, 0])

    // Barras con gradiente
    const defs = svg.append("defs")
    
    addictionData.forEach((d, i) => {
      const gradient = defs.append("linearGradient")
        .attr("id", `gradient-${i}`)
        .attr("gradientUnits", "userSpaceOnUse")
        .attr("x1", 0).attr("y1", height)
        .attr("x2", 0).attr("y2", 0)
      
      const color = d.level === "Bajo" ? "#10b981" : 
                   d.level === "Medio" ? "#f59e0b" : "#ef4444"
      
      gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", color)
        .attr("stop-opacity", 0.3)
      
      gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", color)
        .attr("stop-opacity", 1)
    })

    // Barras
    g.selectAll(".bar")
      .data(addictionData)
      .join("rect")
      .attr("class", "bar")
      .attr("x", d => x(d.level) || 0)
      .attr("width", x.bandwidth())
      .attr("y", height)
      .attr("height", 0)
      .attr("fill", (d, i) => `url(#gradient-${i})`)
      .attr("rx", 4)
      .transition()
      .duration(1500)
      .delay((d, i) => i * 200)
      .attr("y", d => y(d.usage))
      .attr("height", d => height - y(d.usage))

    // Valores en las barras
    g.selectAll(".bar-label")
      .data(addictionData)
      .join("text")
      .attr("class", "bar-label")
      .attr("x", d => (x(d.level) || 0) + x.bandwidth() / 2)
      .attr("y", d => y(d.usage) - 10)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-weight", "bold")
      .style("font-size", "14px")
      .text(d => `${d.usage.toFixed(1)}h`)
      .attr("opacity", 0)
      .transition()
      .duration(500)
      .delay(1500)
      .attr("opacity", 1)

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

    // Etiquetas de ejes
    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", 0 - margin.left)
      .attr("x", 0 - (height / 2))
      .attr("dy", "1em")
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Horas de Uso Diario")

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Nivel de Adicción")

    // Título
    svg.append("text")
      .attr("x", width / 2 + margin.left)
      .attr("y", 30)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text("Uso Diario del Teléfono por Nivel de Adicción")

  }, [data])

  return <svg ref={svgRef} width="800" height="400" />
}

export function PatternsVisualization({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const width = 800
    const height = 400
    const radius = Math.min(width, height) / 2 - 60

    const g = svg.append("g")
      .attr("transform", `translate(${width / 2},${height / 2})`)

    // Datos para gráfico de dona
    const genderData = Object.entries(data.gender_comparison).map(([gender, values]: [string, any]) => ({
      gender: gender === 'Female' ? 'Mujeres' : 'Hombres',
      usage: values.Daily_Usage_Hours,
      addiction: values.Addiction_Level,
      count: gender === 'Female' ? 520 : 480 // Datos aproximados
    }))

    const pie = d3.pie<any>()
      .value(d => d.count)
      .sort(null)

    const arc = d3.arc<any>()
      .innerRadius(radius * 0.6)
      .outerRadius(radius)

    const outerArc = d3.arc<any>()
      .innerRadius(radius * 1.1)
      .outerRadius(radius * 1.1)

    const color = d3.scaleOrdinal()
      .domain(genderData.map(d => d.gender))
      .range(["#ec4899", "#3b82f6"])

    const arcs = g.selectAll(".arc")
      .data(pie(genderData))
      .join("g")
      .attr("class", "arc")

    // Arcos principales
    arcs.append("path")
      .attr("d", arc)
      .attr("fill", d => color(d.data.gender) as string)
      .attr("opacity", 0)
      .transition()
      .duration(1000)
      .attr("opacity", 0.8)

    // Líneas de conexión para etiquetas
    arcs.append("polyline")
      .attr("opacity", 0)
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .attr("fill", "none")
      .attr("points", function(d) {
        const posA = arc.centroid(d)
        const posB = outerArc.centroid(d)
        const posC = outerArc.centroid(d)
        const midangle = d.startAngle + (d.endAngle - d.startAngle) / 2
        posC[0] = radius * 0.95 * (midangle < Math.PI ? 1 : -1)
        return [posA, posB, posC]
      })
      .transition()
      .duration(1000)
      .delay(500)
      .attr("opacity", 0.7)

    // Etiquetas
    arcs.append("text")
      .attr("dy", ".35em")
      .style("text-anchor", function(d) {
        const midangle = d.startAngle + (d.endAngle - d.startAngle) / 2
        return (midangle < Math.PI ? "start" : "end")
      })
      .attr("transform", function(d) {
        const pos = outerArc.centroid(d)
        const midangle = d.startAngle + (d.endAngle - d.startAngle) / 2
        pos[0] = radius * 0.99 * (midangle < Math.PI ? 1 : -1)
        return "translate(" + pos + ")"
      })
      .style("fill", "white")
      .style("font-weight", "bold")
      .style("font-size", "14px")
      .text(d => `${d.data.gender}: ${d.data.usage.toFixed(1)}h`)
      .attr("opacity", 0)
      .transition()
      .duration(1000)
      .delay(800)
      .attr("opacity", 1)

    // Título
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", 40)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text("Uso Diario por Género")

    // Estadísticas centrales
    g.append("text")
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "16px")
      .style("font-weight", "bold")
      .attr("y", -10)
      .text("Promedio General")
      .attr("opacity", 0)
      .transition()
      .duration(1000)
      .delay(1200)
      .attr("opacity", 1)

    g.append("text")
      .attr("text-anchor", "middle")
      .style("fill", "#fbbf24")
      .style("font-size", "24px")
      .style("font-weight", "bold")
      .attr("y", 15)
      .text(`${((genderData[0].usage + genderData[1].usage) / 2).toFixed(1)}h`)
      .attr("opacity", 0)
      .transition()
      .duration(1000)
      .delay(1400)
      .attr("opacity", 1)

  }, [data])

  return <svg ref={svgRef} width="800" height="400" />
}

export function ImpactVisualization({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const margin = { top: 60, right: 100, bottom: 60, left: 70 }
    const width = 800 - margin.left - margin.right
    const height = 400 - margin.top - margin.bottom

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)

    // Datos para líneas múltiples
    const metrics = [
      { key: 'Sleep_Hours', label: 'Horas de Sueño', color: '#10b981' },
      { key: 'Academic_Performance', label: 'Rendimiento Académico', color: '#3b82f6' },
      { key: 'Exercise_Hours', label: 'Horas de Ejercicio', color: '#f59e0b' }
    ]
    const addictionLevels = ['Bajo', 'Medio', 'Alto']
    
    const lineData = metrics.map(metric => ({
      ...metric,
      values: addictionLevels.map(level => ({
        level,
        value: data.addiction_impact[level][metric.key]
      }))
    }))

    const x = d3.scalePoint()
      .domain(addictionLevels)
      .range([0, width])

    // Escala Y normalizada para mejor visualización
    const allValues = lineData.flatMap(d => d.values.map(v => v.value))
    const y = d3.scaleLinear()
      .domain([d3.min(allValues) || 0, d3.max(allValues) || 100])
      .range([height, 0])

    const line = d3.line<any>()
      .x(d => x(d.level) || 0)
      .y(d => y(d.value))
      .curve(d3.curveMonotoneX)

    // Líneas con animación
    lineData.forEach((d, i) => {
      const path = g.append("path")
        .datum(d.values)
        .attr("fill", "none")
        .attr("stroke", d.color)
        .attr("stroke-width", 3)
        .attr("d", line)
        .attr("opacity", 0)

      const totalLength = path.node()?.getTotalLength() || 0
      
      path
        .attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(2000)
        .delay(i * 300)
        .ease(d3.easeLinear)
        .attr("stroke-dashoffset", 0)
        .attr("opacity", 1)
    })

    // Puntos en las líneas
    lineData.forEach((d, i) => {
      g.selectAll(`.dot-${i}`)
        .data(d.values)
        .join("circle")
        .attr("class", `dot-${i}`)
        .attr("cx", d => x(d.level) || 0)
        .attr("cy", d => y(d.value))
        .attr("r", 6)
        .attr("fill", d.color)
        .attr("stroke", "white")
        .attr("stroke-width", 2)
        .attr("opacity", 0)
        .transition()
        .duration(500)
        .delay(2000 + i * 300)
        .attr("opacity", 1)

      // Etiquetas de valores
      g.selectAll(`.label-${i}`)
        .data(d.values)
        .join("text")
        .attr("class", `label-${i}`)
        .attr("x", d => x(d.level) || 0)
        .attr("y", d => y(d.value) - 15)
        .attr("text-anchor", "middle")
        .style("fill", "white")
        .style("font-size", "12px")
        .style("font-weight", "bold")
        .text(d => d.value.toFixed(1))
        .attr("opacity", 0)
        .transition()
        .duration(500)
        .delay(2500 + i * 300)
        .attr("opacity", 1)
    })

    // Ejes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("fill", "white")
      .style("font-size", "14px")

    g.append("g")
      .call(d3.axisLeft(y))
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
      .text("Valores")

    g.append("text")
      .attr("transform", `translate(${width / 2}, ${height + margin.bottom - 10})`)
      .style("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "14px")
      .text("Nivel de Adicción")

    // Leyenda
    const legend = svg.append("g")
      .attr("transform", `translate(${width + margin.left + 20}, ${margin.top + 20})`)

    metrics.forEach((metric, i) => {
      const legendRow = legend.append("g")
        .attr("transform", `translate(0, ${i * 25})`)

      legendRow.append("line")
        .attr("x1", 0)
        .attr("x2", 20)
        .attr("y1", 10)
        .attr("y2", 10)
        .attr("stroke", metric.color)
        .attr("stroke-width", 3)

      legendRow.append("circle")
        .attr("cx", 10)
        .attr("cy", 10)
        .attr("r", 4)
        .attr("fill", metric.color)
        .attr("stroke", "white")
        .attr("stroke-width", 1)

      legendRow.append("text")
        .attr("x", 30)
        .attr("y", 10)
        .attr("dy", "0.35em")
        .style("fill", "white")
        .style("font-size", "12px")
        .text(metric.label)
    })

    // Título
    svg.append("text")
      .attr("x", width / 2 + margin.left)
      .attr("y", 30)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text("Impacto del Nivel de Adicción en Diferentes Aspectos")

  }, [data])

  return <svg ref={svgRef} width="800" height="400" />
}

export function SolutionsVisualization({ data }: { data: any }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!data || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const width = 800
    const height = 400

    // Crear una visualización de red mostrando factores protectores
    const nodes = [
      { id: "adolescente", group: 1, size: 25, label: "Adolescente", x: width/2, y: height/2 },
      { id: "familia", group: 2, size: 18, label: "Apoyo Familiar" },
      { id: "ejercicio", group: 3, size: 18, label: "Actividad Física" },
      { id: "sueño", group: 4, size: 18, label: "Buen Sueño" },
      { id: "academico", group: 5, size: 18, label: "Enfoque Académico" },
      { id: "social", group: 6, size: 18, label: "Vida Social" },
      { id: "hobbies", group: 7, size: 15, label: "Hobbies Offline" }
    ]

    const links = [
      { source: "adolescente", target: "familia", strength: 0.9, label: "Comunicación" },
      { source: "adolescente", target: "ejercicio", strength: 0.8, label: "Bienestar" },
      { source: "adolescente", target: "sueño", strength: 0.9, label: "Descanso" },
      { source: "adolescente", target: "academico", strength: 0.7, label: "Rendimiento" },
      { source: "adolescente", target: "social", strength: 0.6, label: "Relaciones" },
      { source: "adolescente", target: "hobbies", strength: 0.5, label: "Creatividad" },
      { source: "familia", target: "academico", strength: 0.4, label: "Apoyo" },
      { source: "ejercicio", target: "sueño", strength: 0.6, label: "Salud" },
      { source: "social", target: "hobbies", strength: 0.3, label: "Diversión" }
    ]

    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d: any) => d.id).strength(d => d.strength))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(d => d.size + 5))

    const g = svg.append("g")

    // Enlaces
    const link = g.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", d => Math.sqrt(d.strength * 8))
      .attr("opacity", 0)

    // Nodos
    const node = g.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", d => d.size)
      .attr("fill", d => {
        const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899"]
        return colors[d.group - 1]
      })
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .attr("opacity", 0)

    // Etiquetas
    const labels = g.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text(d => d.label)
      .style("fill", "white")
      .style("font-size", d => d.id === "adolescente" ? "14px" : "12px")
      .style("font-weight", d => d.id === "adolescente" ? "bold" : "normal")
      .style("text-anchor", "middle")
      .attr("dy", d => d.id === "adolescente" ? "0.35em" : "0.35em")
      .attr("opacity", 0)

    // Animación de entrada
    link.transition()
      .duration(1000)
      .delay(500)
      .attr("opacity", 0.6)

    node.transition()
      .duration(1000)
      .attr("opacity", 0.8)

    labels.transition()
      .duration(1000)
      .delay(200)
      .attr("opacity", 1)

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y)

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y)

      labels
        .attr("x", (d: any) => d.x)
        .attr("y", (d: any) => d.y)
    })

    // Título
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", 30)
      .attr("text-anchor", "middle")
      .style("fill", "white")
      .style("font-size", "18px")
      .style("font-weight", "bold")
      .text("Red de Factores Protectores")

    // Subtítulo
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", 50)
      .attr("text-anchor", "middle")
      .style("fill", "#d1d5db")
      .style("font-size", "14px")
      .text("Elementos clave para un uso saludable de la tecnología")

  }, [data])

  return <svg ref={svgRef} width="800" height="400" />
}
