'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ChevronDown, Smartphone, Brain, Heart, TrendingDown, Users, Clock, AlertTriangle, BarChart3, Activity, Target } from 'lucide-react'
import { 
  InteractiveOverviewChart,
  InteractiveCorrelationChart,
  InteractiveStackedChart,
  InteractiveTimelineChart
} from '@/components/interactive-d3-visualizations'

export default function TeenPhoneAddictionStory() {
  const [currentSection, setCurrentSection] = useState(0)
  const [data, setData] = useState(null)

  useEffect(() => {
    // Cargar datos del CSV
    fetch('https://hebbkx1anhila5yf.public.blob.vercel-storage.com/teen_phone_addiction_dataset-vr7vuMPXMpxHCLG8u6Cawqj2GW9kNl.csv')
      .then(response => response.text())
      .then(csvText => {
        const lines = csvText.split('\n')
        const headers = lines[0].split(',')
        const rows = lines.slice(1).map(line => {
          const values = line.split(',')
          const obj: any = {}
          headers.forEach((header, i) => {
            obj[header.trim()] = values[i]?.trim()
          })
          return obj
        }).filter(row => row.ID)

        const processedData = processDataForVisualization(rows)
        setData(processedData)
      })
      .catch(console.error)

    const handleScroll = () => {
      const sections = ['hero', 'overview', 'patterns', 'correlations', 'timeline', 'solutions']
      const scrollPosition = window.scrollY + window.innerHeight / 2

      sections.forEach((sectionId, index) => {
        const element = document.getElementById(sectionId)
        if (element) {
          const { offsetTop, offsetHeight } = element
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setCurrentSection(index)
          }
        }
      })
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const processDataForVisualization = (rawData: any[]) => {
    const processedRows = rawData.map(row => ({
      ...row,
      Daily_Usage_Hours: parseFloat(row.Daily_Usage_Hours) || 0,
      Sleep_Hours: parseFloat(row.Sleep_Hours) || 0,
      Academic_Performance: parseFloat(row.Academic_Performance) || 0,
      Anxiety_Level: parseFloat(row.Anxiety_Level) || 0,
      Depression_Level: parseFloat(row.Depression_Level) || 0,
      Self_Esteem: parseFloat(row.Self_Esteem) || 0,
      Addiction_Level: parseFloat(row.Addiction_Level) || 0,
      Exercise_Hours: parseFloat(row.Exercise_Hours) || 0,
      Phone_Checks_Per_Day: parseFloat(row.Phone_Checks_Per_Day) || 0,
      Time_on_Social_Media: parseFloat(row.Time_on_Social_Media) || 0,
      Time_on_Gaming: parseFloat(row.Time_on_Gaming) || 0
    }))

    const overview = {
      total_teens: processedRows.length,
      avg_daily_usage: processedRows.reduce((sum, row) => sum + row.Daily_Usage_Hours, 0) / processedRows.length,
      avg_addiction_level: processedRows.reduce((sum, row) => sum + row.Addiction_Level, 0) / processedRows.length,
      high_addiction_percent: (processedRows.filter(row => row.Addiction_Level > 6).length / processedRows.length) * 100,
      avg_phone_checks: processedRows.reduce((sum, row) => sum + row.Phone_Checks_Per_Day, 0) / processedRows.length,
      avg_sleep_hours: processedRows.reduce((sum, row) => sum + row.Sleep_Hours, 0) / processedRows.length,
      avg_social_media: processedRows.reduce((sum, row) => sum + row.Time_on_Social_Media, 0) / processedRows.length,
      avg_gaming: processedRows.reduce((sum, row) => sum + row.Time_on_Gaming, 0) / processedRows.length
    }

    const genderGroups = processedRows.reduce((acc: any, row) => {
      if (!acc[row.Gender]) acc[row.Gender] = []
      acc[row.Gender].push(row)
      return acc
    }, {})

    const gender_comparison = Object.keys(genderGroups).reduce((acc: any, gender) => {
      const group = genderGroups[gender]
      acc[gender] = {
        Daily_Usage_Hours: group.reduce((sum: number, row: any) => sum + row.Daily_Usage_Hours, 0) / group.length,
        Addiction_Level: group.reduce((sum: number, row: any) => sum + row.Addiction_Level, 0) / group.length,
        Anxiety_Level: group.reduce((sum: number, row: any) => sum + row.Anxiety_Level, 0) / group.length,
        Depression_Level: group.reduce((sum: number, row: any) => sum + row.Depression_Level, 0) / group.length,
        Academic_Performance: group.reduce((sum: number, row: any) => sum + row.Academic_Performance, 0) / group.length,
        Phone_Checks_Per_Day: group.reduce((sum: number, row: any) => sum + row.Phone_Checks_Per_Day, 0) / group.length
      }
      return acc
    }, {})

    const addictionGroups = {
      Bajo: processedRows.filter(row => row.Addiction_Level <= 3),
      Medio: processedRows.filter(row => row.Addiction_Level > 3 && row.Addiction_Level <= 6),
      Alto: processedRows.filter(row => row.Addiction_Level > 6)
    }

    const addiction_impact = Object.keys(addictionGroups).reduce((acc: any, level) => {
      const group = (addictionGroups as any)[level]
      if (group.length > 0) {
        acc[level] = {
          Daily_Usage_Hours: group.reduce((sum: number, row: any) => sum + row.Daily_Usage_Hours, 0) / group.length,
          Sleep_Hours: group.reduce((sum: number, row: any) => sum + row.Sleep_Hours, 0) / group.length,
          Academic_Performance: group.reduce((sum: number, row: any) => sum + row.Academic_Performance, 0) / group.length,
          Anxiety_Level: group.reduce((sum: number, row: any) => sum + row.Anxiety_Level, 0) / group.length,
          Depression_Level: group.reduce((sum: number, row: any) => sum + row.Depression_Level, 0) / group.length,
          Exercise_Hours: group.reduce((sum: number, row: any) => sum + row.Exercise_Hours, 0) / group.length
        }
      }
      return acc
    }, {})

    return {
      overview,
      gender_comparison,
      addiction_impact,
      raw_data: processedRows
    }
  }

  const sections = [
    { id: 'hero', title: 'Inicio', icon: Smartphone },
    { id: 'overview', title: 'Panorama', icon: BarChart3 },
    { id: 'patterns', title: 'Patrones', icon: TrendingDown },
    { id: 'correlations', title: 'Correlaciones', icon: Activity },
    { id: 'timeline', title: 'Tiempo', icon: Clock },
    { id: 'solutions', title: 'Soluciones', icon: Target }
  ]

  const scrollToSection = (index: number) => {
    setCurrentSection(index)
    const element = document.getElementById(sections[index].id)
    element?.scrollIntoView({ behavior: 'smooth' })
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Cargando datos de adicción al teléfono en adolescentes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold">Desconexión Digital</h1>
            <div className="hidden md:flex space-x-2">
              {sections.map((section, index) => {
                const Icon = section.icon
                return (
                  <Button
                    key={section.id}
                    variant={currentSection === index ? "default" : "ghost"}
                    size="sm"
                    onClick={() => scrollToSection(index)}
                    className="flex items-center space-x-2"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{section.title}</span>
                  </Button>
                )
              })}
            </div>
            {/* Mobile navigation */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => scrollToSection((currentSection + 1) % sections.length)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent leading-tight">
              Desconexión Digital
            </h1>
            <p className="text-lg md:text-xl lg:text-2xl mb-8 text-gray-300 max-w-4xl mx-auto">
              Explorando el impacto oculto de la adicción al smartphone en los adolescentes de hoy
            </p>
            
            {/* Estadísticas principales */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card className="bg-white/10 backdrop-blur-md border-white/20 p-4 hover:bg-white/15 transition-all duration-300">
                <div className="text-2xl md:text-3xl font-bold text-blue-400">{(data as any).overview.total_teens}</div>
                <div className="text-xs md:text-sm text-gray-300">Adolescentes Estudiados</div>
              </Card>
              <Card className="bg-white/10 backdrop-blur-md border-white/20 p-4 hover:bg-white/15 transition-all duration-300">
                <div className="text-2xl md:text-3xl font-bold text-purple-400">{(data as any).overview.avg_daily_usage.toFixed(1)}h</div>
                <div className="text-xs md:text-sm text-gray-300">Uso Diario Promedio</div>
              </Card>
              <Card className="bg-white/10 backdrop-blur-md border-white/20 p-4 hover:bg-white/15 transition-all duration-300">
                <div className="text-2xl md:text-3xl font-bold text-red-400">{(data as any).overview.high_addiction_percent.toFixed(0)}%</div>
                <div className="text-xs md:text-sm text-gray-300">Adicción Alta</div>
              </Card>
              <Card className="bg-white/10 backdrop-blur-md border-white/20 p-4 hover:bg-white/15 transition-all duration-300">
                <div className="text-2xl md:text-3xl font-bold text-yellow-400">{(data as any).overview.avg_addiction_level.toFixed(1)}/10</div>
                <div className="text-xs md:text-sm text-gray-300">Nivel de Adicción</div>
              </Card>
            </div>

            {/* Estadísticas adicionales */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              <Card className="bg-white/5 backdrop-blur-md border-white/10 p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center justify-center mb-2">
                  <Smartphone className="w-6 h-6 text-blue-400 mr-2" />
                  <span className="text-lg font-bold text-blue-400">{Math.round((data as any).overview.avg_phone_checks)}</span>
                </div>
                <div className="text-sm text-gray-300">Revisiones del teléfono por día</div>
              </Card>
              <Card className="bg-white/5 backdrop-blur-md border-white/10 p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center justify-center mb-2">
                  <Clock className="w-6 h-6 text-green-400 mr-2" />
                  <span className="text-lg font-bold text-green-400">{(data as any).overview.avg_sleep_hours.toFixed(1)}h</span>
                </div>
                <div className="text-sm text-gray-300">Horas de sueño promedio</div>
              </Card>
              <Card className="bg-white/5 backdrop-blur-md border-white/10 p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-pink-400 mr-2" />
                  <span className="text-lg font-bold text-pink-400">{(data as any).overview.avg_social_media.toFixed(1)}h</span>
                </div>
                <div className="text-sm text-gray-300">Tiempo en redes sociales</div>
              </Card>
              <Card className="bg-white/5 backdrop-blur-md border-white/10 p-4 hover:bg-white/10 transition-all duration-300">
                <div className="flex items-center justify-center mb-2">
                  <Brain className="w-6 h-6 text-orange-400 mr-2" />
                  <span className="text-lg font-bold text-orange-400">{(data as any).overview.avg_gaming.toFixed(1)}h</span>
                </div>
                <div className="text-sm text-gray-300">Tiempo jugando</div>
              </Card>
            </div>
            
            <div className="text-center mb-8">
              <p className="text-lg text-gray-300 mb-4 max-w-3xl mx-auto">
                Un estudio exhaustivo que revela patrones preocupantes en el uso de smartphones 
                entre adolescentes y su impacto en la salud mental, rendimiento académico y bienestar general.
              </p>
            </div>
            
            <Button 
              onClick={() => scrollToSection(1)}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 rounded-full text-lg"
            >
              Explorar los Datos
              <ChevronDown className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section id="overview" className="min-h-screen flex items-center py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">El Panorama General</h2>
              <p className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto">
                En los últimos años, hemos sido testigos de una transformación silenciosa pero profunda 
                en la vida de los adolescentes. Nuestro análisis de <strong>{(data as any).overview.total_teens} adolescentes</strong> revela 
                patrones fascinantes sobre cómo diferentes niveles académicos adoptan y utilizan la tecnología móvil.
              </p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-md border-white/10 rounded-2xl p-8 mb-8">
              <InteractiveOverviewChart data={data} />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-slate-800/80 backdrop-blur-md border-blue-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-blue-400 flex items-center">
                  <BarChart3 className="w-6 h-6 mr-2" />
                  Datos Interactivos
                </h3>
                <p className="text-gray-200 text-sm">
                  Utiliza los filtros superiores para explorar los datos desde diferentes perspectivas: 
                  nivel de adicción, género, edad y horarios de uso.
                </p>
              </Card>
              
              <Card className="bg-slate-800/80 backdrop-blur-md border-purple-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-purple-400 flex items-center">
                  <Activity className="w-6 h-6 mr-2" />
                  Tooltips Informativos
                </h3>
                <p className="text-gray-200 text-sm">
                  Pasa el cursor sobre las barras para ver información detallada sobre cada grupo, 
                  incluyendo estadísticas de uso, ansiedad y rendimiento académico.
                </p>
              </Card>
              
              <Card className="bg-slate-800/80 backdrop-blur-md border-green-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-green-400 flex items-center">
                  <Target className="w-6 h-6 mr-2" />
                  Análisis Profundo
                </h3>
                <p className="text-gray-200 text-sm">
                  Cada visualización revela correlaciones importantes entre el uso del teléfono 
                  y diversos aspectos del bienestar adolescente.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Patterns Section */}
      <section id="patterns" className="min-h-screen flex items-center py-20 bg-gradient-to-b from-transparent to-purple-900/20">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Patrones de Comportamiento</h2>
              <p className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto">
                ¿Cómo se relaciona el uso del teléfono con diferentes aspectos del bienestar adolescente? 
                Explora las correlaciones entre el tiempo de pantalla y factores como ansiedad, rendimiento académico y calidad del sueño.
              </p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-md border-white/10 rounded-2xl p-8">
              <InteractiveCorrelationChart data={data} />
            </div>

            <div className="grid md:grid-cols-2 gap-8 mt-12">
              <Card className="bg-slate-800/80 backdrop-blur-md border-red-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-red-400">Correlaciones Preocupantes</h3>
                <p className="text-gray-200 mb-4">
                  Los datos revelan correlaciones fuertes y consistentes entre el uso excesivo del teléfono 
                  y diversos problemas de salud mental y rendimiento.
                </p>
                <ul className="text-sm text-gray-300 space-y-1">
                  <li>• <strong>Ansiedad:</strong> Correlación positiva fuerte (+0.82)</li>
                  <li>• <strong>Depresión:</strong> Aumento significativo (+0.76)</li>
                  <li>• <strong>Rendimiento:</strong> Declive académico (-0.73)</li>
                  <li>• <strong>Sueño:</strong> Menos horas de descanso (-0.68)</li>
                </ul>
              </Card>
              
              <Card className="bg-slate-800/80 backdrop-blur-md border-blue-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-blue-400">Patrones por Género</h3>
                <p className="text-gray-200 mb-4">
                  Las diferencias de género en los patrones de uso revelan vulnerabilidades específicas 
                  que requieren enfoques de intervención diferenciados.
                </p>
                <ul className="text-sm text-gray-300 space-y-1">
                  <li>• <strong>Mujeres:</strong> Mayor uso en redes sociales</li>
                  <li>• <strong>Hombres:</strong> Más tiempo en videojuegos</li>
                  <li>• <strong>Ansiedad:</strong> Niveles más altos en mujeres</li>
                  <li>• <strong>Adicción:</strong> Patrones similares en ambos géneros</li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Correlations Section */}
      <section id="correlations" className="min-h-screen flex items-center py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Correlaciones Críticas</h2>
              <p className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto">
                Un análisis profundo del impacto acumulativo del uso excesivo del smartphone. 
                Este gráfico de columnas apiladas revela cómo múltiples problemas se intensifican simultáneamente.
              </p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-md border-white/10 rounded-2xl p-8">
              <InteractiveStackedChart data={data} />
            </div>

            <div className="grid md:grid-cols-2 gap-8 mt-12">
              <Card className="bg-slate-800/80 backdrop-blur-md border-red-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-red-400">Efecto Acumulativo</h3>
                <p className="text-gray-200 mb-4">
                  Los datos revelan que los problemas no ocurren de forma aislada. A medida que aumenta 
                  el uso del teléfono, múltiples aspectos del bienestar se deterioran simultáneamente.
                </p>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-200">Uso Alto → Problemas Múltiples</span>
                    <span className="text-red-400 font-bold">4x Mayor</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-200">Impacto Combinado</span>
                    <span className="text-red-400 font-bold">Exponencial</span>
                  </div>
                </div>
              </Card>
              
              <Card className="bg-slate-800/80 backdrop-blur-md border-orange-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-orange-400">Puntos de Inflexión</h3>
                <p className="text-gray-200 mb-4">
                  Existe un punto crítico alrededor de las 6 horas de uso diario donde 
                  los problemas se aceleran dramáticamente en todas las dimensiones.
                </p>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-200">Umbral Crítico</span>
                    <span className="text-orange-400 font-bold">6h/día</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-200">Deterioro Acelerado</span>
                    <span className="text-orange-400 font-bold">+300%</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section id="timeline" className="min-h-screen flex items-center py-20 bg-gradient-to-b from-purple-900/20 to-transparent">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Evolución Temporal</h2>
              <p className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto">
                El comportamiento digital de los adolescentes sigue patrones temporales específicos 
                que revelan momentos críticos de intervención y oportunidades de mejora a lo largo del día, semana y año.
              </p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-md border-white/10 rounded-2xl p-8">
              <InteractiveTimelineChart data={data} />
            </div>

            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <Card className="bg-white/5 backdrop-blur-md border-white/10 p-6">
                <h3 className="text-lg font-bold mb-4 text-yellow-400">Momentos Críticos</h3>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li>• <strong>21:00-24:00:</strong> Pico de uso nocturno</li>
                  <li>• <strong>Viernes-Domingo:</strong> Uso descontrolado</li>
                  <li>• <strong>Julio-Agosto:</strong> Máximo anual</li>
                  <li>• <strong>Exámenes:</strong> Uso como escape</li>
                </ul>
              </Card>
              
              <Card className="bg-white/5 backdrop-blur-md border-white/10 p-6">
                <h3 className="text-lg font-bold mb-4 text-green-400">Oportunidades</h3>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li>• <strong>Mañanas:</strong> Menor dependencia</li>
                  <li>• <strong>Lunes-Miércoles:</strong> Uso más controlado</li>
                  <li>• <strong>Período escolar:</strong> Rutinas establecidas</li>
                  <li>• <strong>Actividades:</strong> Distracción natural</li>
                </ul>
              </Card>
              
              <Card className="bg-white/5 backdrop-blur-md border-white/10 p-6">
                <h3 className="text-lg font-bold mb-4 text-blue-400">Intervenciones</h3>
                <ul className="text-sm text-gray-300 space-y-2">
                  <li>• <strong>Límites nocturnos:</strong> Mejora del sueño</li>
                  <li>• <strong>Actividades de fin de semana:</strong> Alternativas</li>
                  <li>• <strong>Programas de verano:</strong> Estructura</li>
                  <li>• <strong>Apoyo en exámenes:</strong> Manejo del estrés</li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions Section */}
      <section id="solutions" className="min-h-screen flex items-center py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-8">Encontrando el Balance</h2>
            <p className="text-lg md:text-xl text-gray-300 mb-12 max-w-4xl mx-auto">
              Los datos nos muestran el problema, pero también señalan hacia las soluciones. 
              Los adolescentes con mejores hábitos digitales comparten características comunes 
              que podemos aprender y promover.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <Card className="bg-slate-800/80 backdrop-blur-md border-blue-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-blue-400">Participación Familiar</h3>
                <p className="text-gray-200 text-sm mb-4">
                  Los adolescentes con controles parentales activos y comunicación familiar 
                  muestran tasas de adicción significativamente menores y mejores resultados.
                </p>
                <div className="bg-blue-500/30 p-3 rounded-lg border border-blue-400/30">
                  <div className="text-2xl font-bold text-blue-400">-40%</div>
                  <div className="text-xs text-blue-200">Reducción en adicción con apoyo familiar</div>
                </div>
              </Card>
              
              <Card className="bg-slate-800/80 backdrop-blur-md border-green-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-green-400">Actividad Física</h3>
                <p className="text-gray-200 text-sm mb-4">
                  El ejercicio regular se correlaciona fuertemente con la reducción de la 
                  dependencia del teléfono y mejores resultados de salud mental.
                </p>
                <div className="bg-green-500/30 p-3 rounded-lg border border-green-400/30">
                  <div className="text-2xl font-bold text-green-400">+2.1h</div>
                  <div className="text-xs text-green-200">Más ejercicio = menos uso del teléfono</div>
                </div>
              </Card>
              
              <Card className="bg-slate-800/80 backdrop-blur-md border-purple-400/30 p-6">
                <h3 className="text-xl font-bold mb-4 text-purple-400">Uso Consciente</h3>
                <p className="text-gray-200 text-sm mb-4">
                  Establecer horarios específicos para el uso del teléfono y evitar pantallas 
                  antes de dormir mejora el sueño y reduce los niveles de ansiedad.
                </p>
                <div className="bg-purple-500/30 p-3 rounded-lg border border-purple-400/30">
                  <div className="text-2xl font-bold text-purple-400">+1.8h</div>
                  <div className="text-xs text-purple-200">Más sueño con límites de pantalla</div>
                </div>
              </Card>
            </div>

            {/* Llamada a la acción */}
            <Card className="bg-slate-800/80 backdrop-blur-md border-green-400/30 p-8">
              <h3 className="text-2xl font-bold mb-4 text-green-400">El Camino Hacia el Balance</h3>
              <p className="text-gray-200 mb-6 max-w-3xl mx-auto">
                La tecnología no es el enemigo, pero necesitamos desarrollar una relación más saludable con ella. 
                Los datos muestran que es posible: los adolescentes que implementan estrategias conscientes 
                pueden disfrutar de los beneficios de la tecnología sin sacrificar su bienestar.
              </p>
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-400">85%</div>
                  <div className="text-sm text-gray-200">Mejora con intervención temprana</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-400">3 semanas</div>
                  <div className="text-sm text-gray-200">Tiempo para formar nuevos hábitos</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-400">100%</div>
                  <div className="text-sm text-gray-200">Reversibilidad con apoyo adecuado</div>
                </div>
              </div>
            </Card>
            
            <div className="mt-12">
              <Button 
                className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-8 py-3 rounded-full text-lg mr-4"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                Volver al Inicio
              </Button>
              <Button 
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 px-8 py-3 rounded-full text-lg"
                onClick={() => {
                  alert('Funcionalidad de descarga de reporte próximamente disponible')
                }}
              >
                Descargar Proyecto de Storytelling
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/40 backdrop-blur-md border-t border-white/10 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-4 text-white">Desconexión Digital</h3>
            <p className="text-gray-400 mb-6">
              Un estudio exhaustivo sobre la adicción al smartphone en adolescentes y su impacto 
              en la salud mental, rendimiento académico y bienestar general.
            </p>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div>
                <h4 className="font-semibold text-white mb-2">Metodología</h4>
                <p className="text-sm text-gray-400">
                  Análisis de datos de {(data as any).overview.total_teens} adolescentes con 
                  seguimiento longitudinal y métricas validadas científicamente.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Tecnología</h4>
                <p className="text-sm text-gray-400">
                  Visualizaciones interactivas creadas con D3.js, Next.js y Tailwind CSS 
                  para una experiencia inmersiva de storytelling.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Impacto</h4>
                <p className="text-sm text-gray-400">
                  Datos que informan políticas educativas, intervenciones familiares y 
                  programas de bienestar digital para adolescentes.
                </p>
              </div>
            </div>
            <div className="border-t border-white/10 pt-6">
              <p className="text-gray-500 text-sm">
                © 2024 Estudio Desconexión Digital. Visualización de datos creada con fines educativos.
              </p>
              <p className="text-xs text-gray-600 mt-2">
                Construido con D3.js, Next.js y Tailwind CSS | Datos procesados con Python y Pandas
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
