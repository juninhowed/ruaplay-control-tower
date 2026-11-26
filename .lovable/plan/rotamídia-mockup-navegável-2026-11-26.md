# RotaMídia — mockup navegável

## Objetivo
Criar uma demonstração somente front-end, em português do Brasil, com dados fictícios realistas de São Paulo. Todas as telas terão navegação e ações visuais; não haverá autenticação real, banco de dados, rastreamento, chamadas externas ou integrações operacionais.

O projeto está na estrutura inicial, com a página principal ainda vazia. A primeira tela será a **Visão Geral / Torre de Controle**, não uma página de apresentação.

## Direção visual
- Estilo operacional profissional, com tabelas legíveis, informações compactas e hierarquia clara.
- Tema claro por padrão e alternância para tema escuro.
- Cor primária `#0F766E`, acento de alertas `#F97316`, fonte Inter e ícones Lucide.
- Sidebar recolhível, com ícones acessíveis quando fechada; adaptação para celulares e computadores.
- Status diferenciados por cor e texto, sem depender apenas da cor.

## 1. Prioridade: Torre de Controle
- Cinco indicadores: agentes ativos, entregas hoje, panfletos distribuídos, TVs online e alertas abertos.
- Mapa ilustrativo de São Paulo com ruas, referências urbanas e marcadores de motoboys, promotores, TVs e alertas nas cores solicitadas.
- Controles de zoom, filtros por tipo de marcador e seleção de um agente para destacar sua posição e abrir detalhes.
- Lista lateral de agentes com foto, função e status Online, Em rota, Em pausa ou Offline.
- Feed de alertas fictícios, incluindo saída de perímetro, com ações para consultar e marcar como tratado.

## 2. Prioridade: Gestão de TVs e Mídia
- Abas para telas, biblioteca de mídia e playlists.
- TVs com status, último sinal, conteúdo atual, temperatura, memória e detalhes individuais.
- Pareamento simulado por PIN, com modal e confirmação visual; nenhuma conexão real com dispositivos.
- Biblioteca com miniaturas de imagens e vídeos de demonstração. Seleção de arquivos locais cria itens de prévia na sessão, sem envio para servidor.
- Playlists editáveis em estado local, segmentação por grupos de TVs e grade semanal de horários.

## 3. Prioridade: Aplicativo do Agente
Página acessível pela sidebar, com telas navegáveis dentro de uma moldura de celular e alternância entre promotor e motoboy.

- Login demonstrativo e confirmação visual de biometria.
- Início de turno com câmera facial simulada e confirmação de localização.
- Promotor: mapa com perímetro verde, cronômetro, contador de panfletos, comprovação fotográfica simulada e confirmação de SOS.
- Motoboy: lista de corridas, detalhe da rota, transições “Coletei” e “Entreguei” e estado visual de comunicação por voz.
- Alternância de conexão para mostrar “Offline — sincronizando quando reconectar”.
- Perfil, documentos e histórico de turnos; encerramento do turno com resumo.

## 4. Demais páginas administrativas
Construir versões mais simples, mas navegáveis e com as ações principais funcionando visualmente:

| Página | Conteúdo e interações |
|---|---|
| Equipe e Frota | Tabela com fotos, função, status, turno, validade da CNH com destaque para vencida, “Ver no mapa”, cadastro em modal com documentos, vínculo e veículo, escala semanal. |
| Roteirização e Despacho | Pedidos com origem, destino, distância, previsão e status; mapa ao lado; otimização e despacho simulados alteram a rota e o agente atribuído. |
| Pontos e Cercas Virtuais | Cruzamentos com polígonos, promotor, horário e situação dentro/fora; desenho demonstrativo de uma cerca com nome e confirmação. |
| Comprovações | Galeria com data, hora e coordenadas sobre as fotos, filtros por data/ponto/promotor, selo anti-fraude demonstrativo e ações Aprovar/Reprovar. |
| Relatórios e BI | Gráficos de panfletos, quilômetros, permanência e entregas; tabela Proof of Play; botões PDF/Excel com confirmação de exportação simulada, sem afirmar que um arquivo real foi gerado. |
| Segurança e Auditoria | Log fictício, usuários e perfis, estado demonstrativo de MFA, consentimento LGPD e política ilustrativa de retenção de localização. Sem aplicar permissões reais. |
| Portal do Anunciante | Visão reduzida com campanhas, exibições por TV e resultados de panfletagem. |

## 5. Player de TV
- Página própria acessível pela sidebar, com visualização 16:9 e opção de tela cheia.
- Pareamento com QR Code demonstrativo e PIN grande, sem vínculo real.
- Alternância para reprodução de vídeo de exemplo com rodapé discreto de status.
- Retorno claro à gestão de TVs, inclusive ao sair da tela cheia.

## Comportamento do mockup
- Dados coerentes entre agentes, pontos, pedidos, campanhas e TVs.
- Botões acionam modais, filtros, mudanças de status ou confirmações, sem ações operacionais reais.
- Alterações permanecem apenas durante a sessão em estado local e são reiniciadas ao recarregar.
- Fotos, miniaturas e vídeo de demonstração serão incorporados pelo fluxo de assets do projeto; mapas serão ilustrativos, sem chave de serviço de mapas.
- Câmera, biometria, voz, sincronização e monitoramento serão explicitamente demonstrativos, sem pedir permissões desnecessárias.

## Detalhes técnicos
- Preservar TanStack Start e criar uma rota própria para cada página, com a Visão Geral em `/`.
- Compartilhar navegação e estado demonstrativo; manter app do agente e player em módulos específicos.
- Usar Tailwind v4 e componentes shadcn/ui existentes, com cores definidas por tokens e temas claro/escuro.
- Usar Recharts para os gráficos e uma solução de zoom/pan apropriada para os mapas ilustrativos.
- Definir título, descrição e metadados de compartilhamento próprios em cada página.
- Não habilitar Lovable Cloud nem criar serviços de autenticação ou persistência.

## Validação
- Verificar todas as páginas e a sidebar expandida/recolhida em computador e celular.
- Exercitar os fluxos de parear TV, cadastrar agente, despachar pedido, aprovar comprovação e navegar no portal.
- Percorrer os turnos de promotor e motoboy, incluindo comprovação, coleta/entrega, SOS e modo offline.
- Conferir vídeo, imagens, mapas, tema escuro e player 16:9 sem sobreposição de conteúdo.
- Executar os testes existentes de navegação e adicionar testes pequenos para as transições de estado relevantes.

## Entrega
Um mockup navegável das três partes do RotaMídia, com maior refinamento na Torre de Controle, na Gestão de TVs e no aplicativo do agente. As demais áreas terão demonstrações funcionais simplificadas; nenhuma funcionalidade será conectada a uma operação real.