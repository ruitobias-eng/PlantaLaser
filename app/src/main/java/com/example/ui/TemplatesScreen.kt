package com.example.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.core.GeometryEngine

enum class TemplateKind { RECTANGLE, L_SHAPE }

@Composable
fun TemplatesScreen(modifier: Modifier = Modifier) {
    var templateKind by remember { mutableStateOf(TemplateKind.RECTANGLE) }

    // Rectangle params
    var rectWidth by remember { mutableStateOf(4.0f) }
    var rectLength by remember { mutableStateOf(3.0f) }

    // L-Shape params
    var lTotalW by remember { mutableStateOf(5.0f) }
    var lTotalL by remember { mutableStateOf(4.0f) }
    var lCutW by remember { mutableStateOf(2.0f) }
    var lCutL by remember { mutableStateOf(2.0f) }

    val vertices = remember(templateKind, rectWidth, rectLength, lTotalW, lTotalL, lCutW, lCutL) {
        when (templateKind) {
            TemplateKind.RECTANGLE -> GeometryEngine.createRectangle(rectWidth.toDouble(), rectLength.toDouble())
            TemplateKind.L_SHAPE -> GeometryEngine.createLShape(
                lTotalW.toDouble(),
                lTotalL.toDouble(),
                lCutW.coerceAtMost(lTotalW - 0.5f).toDouble(),
                lCutL.coerceAtMost(lTotalL - 0.5f).toDouble()
            )
        }
    }

    val area = remember(vertices) { GeometryEngine.calculatePolygonArea(vertices) }
    val perimeter = remember(vertices) { GeometryEngine.calculatePolygonPerimeter(vertices) }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                shape = RoundedCornerShape(14.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Templates Paramétricos Arquitetônicos",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Alvenarias de contorno interno. Ajuste os parâmetros e veja a geometria e quantitativos em tempo real.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = templateKind == TemplateKind.RECTANGLE,
                    onClick = { templateKind = TemplateKind.RECTANGLE },
                    label = { Text("Retângulo (4×3 m Padrão)") },
                    modifier = Modifier.testTag("chip_template_rectangle")
                )
                FilterChip(
                    selected = templateKind == TemplateKind.L_SHAPE,
                    onClick = { templateKind = TemplateKind.L_SHAPE },
                    label = { Text("Ambiente em L (6 Paredes)") },
                    modifier = Modifier.testTag("chip_template_lshape")
                )
            }
        }

        item {
            CadVisualizerCanvas(
                vertices = vertices,
                diagonalIndices = if (templateKind == TemplateKind.RECTANGLE) Pair(0, 2) else null
            )
        }

        item {
            Card(shape = RoundedCornerShape(14.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(text = "Parâmetros do Template", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(10.dp))

                    if (templateKind == TemplateKind.RECTANGLE) {
                        Text(text = "Largura (X): ${"%.2f".format(rectWidth)} m", fontSize = 12.sp)
                        Slider(
                            value = rectWidth,
                            onValueChange = { rectWidth = it },
                            valueRange = 1.5f..10.0f,
                            modifier = Modifier.testTag("slider_rect_width")
                        )

                        Text(text = "Comprimento (Y): ${"%.2f".format(rectLength)} m", fontSize = 12.sp)
                        Slider(
                            value = rectLength,
                            onValueChange = { rectLength = it },
                            valueRange = 1.5f..10.0f,
                            modifier = Modifier.testTag("slider_rect_length")
                        )
                    } else {
                        Text(text = "Largura Total: ${"%.2f".format(lTotalW)} m", fontSize = 12.sp)
                        Slider(
                            value = lTotalW,
                            onValueChange = { lTotalW = it },
                            valueRange = 3.0f..10.0f
                        )

                        Text(text = "Comprimento Total: ${"%.2f".format(lTotalL)} m", fontSize = 12.sp)
                        Slider(
                            value = lTotalL,
                            onValueChange = { lTotalL = it },
                            valueRange = 3.0f..10.0f
                        )

                        Text(text = "Recorte Largura: ${"%.2f".format(lCutW)} m", fontSize = 12.sp)
                        Slider(
                            value = lCutW,
                            onValueChange = { lCutW = it },
                            valueRange = 1.0f..(lTotalW - 1.0f)
                        )

                        Text(text = "Recorte Comprimento: ${"%.2f".format(lCutL)} m", fontSize = 12.sp)
                        Slider(
                            value = lCutL,
                            onValueChange = { lCutL = it },
                            valueRange = 1.0f..(lTotalL - 1.0f)
                        )
                    }

                    HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp))

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        MetricItem("ÁREA INTERNA", "%.2f m²".format(area))
                        MetricItem("PERÍMETRO INTERNO", "%.2f m".format(perimeter))
                        MetricItem("ESPESSURA", "0.15 m sugerida")
                    }
                }
            }
        }
    }
}
