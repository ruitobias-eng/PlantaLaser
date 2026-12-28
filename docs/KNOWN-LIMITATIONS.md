# Limitações Conhecidas e Escopo — Sprint 0

## Implementado e Homologado na Sprint 0
1. Core matemático e geométrico completo (2D e 3D).
2. Solver de quadriláteros com 4 lados independentes e 1 diagonal.
3. Templates paramétricos Retângulo e Ambiente em L.
4. Sistema de conversão de unidades bidirecional canônico.
5. Parser determinístico de medições por voz em português.
6. Contratos de plataforma e Mocks determinísticos de ARCore e BLE.
7. Interface CAD interativa e visualizador com grid em Jetpack Compose.

## Limitações Planejadas para as Próximas Sprints
- **Sprint 1:** O Canvas interativo completo com Pan, Zoom contínuo, Snap magnético em nós e histórico de Undo/Redo será desenvolvido na Sprint 1.
- **Sprint 3 e 4:** O driver nativo ARCore (acesso à câmera e detecção de planos reais via sensor ToF/profundidade) será homologado na Sprint 4, mantendo-se isolado por contratos.
- **Sprint 6:** Conexão Bluetooth SPP/GATT real com trenas físicas será implementada com autorização do usuário na Sprint 6.
