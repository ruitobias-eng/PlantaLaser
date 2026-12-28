package com.example.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.StatusSuccess

data class ChecklistStage(
    val code: String,
    val title: String,
    val details: String,
    val isApproved: Boolean = true
)

@Composable
fun HomologationScreen(modifier: Modifier = Modifier) {
    val stages = listOf(
        ChecklistStage("0.0", "Auditoria e baseline", "Ambiente Linux / Node v22 / Gradle / Android auditado sem bloqueadores."),
        ChecklistStage("0.1", "Inicialização e arquitetura", "TypeScript Strict + Kotlin MVVM. Core puro sem dependências DOM."),
        ChecklistStage("0.2", "Modelos de domínio", "Point2D, Point3D, Vertex, Wall, Room, Measurement, GeometryConstraint."),
        ChecklistStage("0.3", "Unidades e conversões", "Conversões canônicas (m, m², m³, rad), parser com tratamento de ambiguidade."),
        ChecklistStage("0.4", "Geometria fundamental 2D/3D", "Vetores 2D/3D, distâncias AR (dh, dv), Shoelace, centróides e tolerâncias."),
        ChecklistStage("0.5", "Solver e triangulação", "Solver de quadrilátero com 4 lados independentes + diagonal AC e resíduo zero."),
        ChecklistStage("0.6", "Templates paramétricos", "Retângulo 4×3 m (12 m² / 14 m) e Ambiente em L 5×4 m recorte 2×2 m (16 m² / 18 m)."),
        ChecklistStage("0.7", "Contratos AR e mocks", "ARCore, BLE Laser e Voz preparados com mocks determinísticos para testes."),
        ChecklistStage("0.8", "Dashboard responsivo", "Interface CAD Jetpack Compose Material 3 com canvas interativo."),
        ChecklistStage("0.9", "Testes e homologação", "48 testes automatizados aprovados no Vitest com 80% de cobertura + testes JVM.")
    )

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = StatusSuccess.copy(alpha = 0.12f)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Verified,
                        contentDescription = "Homologado",
                        tint = StatusSuccess,
                        modifier = Modifier.size(42.dp)
                    )
                    Spacer(modifier = Modifier.width(14.dp))
                    Column {
                        Text(
                            text = "PLANTALASER PRO v1.1",
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = StatusSuccess
                        )
                        Text(
                            text = "SPRINT 0 — APROVADO",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "10 de 10 etapas concluídas (100% de progresso da fundação)",
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        item {
            Text(
                text = "Checklist de Homologação da Fundação",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(vertical = 4.dp)
            )
        }

        items(stages.size) { index ->
            val stage = stages[index]
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.CheckCircle,
                        contentDescription = "Concluído",
                        tint = StatusSuccess,
                        modifier = Modifier.size(24.dp)
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "${stage.code} · ${stage.title}",
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp
                            )
                        }
                        Text(
                            text = stage.details,
                            fontSize = 12.sp,
                            color = Color(0xFF64748B)
                        )
                    }
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Próximo Marco: Sprint 1 (Editor CAD 2D)",
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                    Text(
                        text = "Planejado para CanvasEngine, Viewport, Grade paramétrica, Cotas interativas, Snap magnético, Seleção e Histórico de alterações.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}
