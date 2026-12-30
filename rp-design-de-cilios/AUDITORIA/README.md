# Biblioteca de Auditoria e Debug — RP Design de Cílios

Esta pasta é o registro oficial de qualidade do aplicativo.

## Regras obrigatórias
1. Nenhuma correção é considerada concluída apenas porque o código foi salvo.
2. Toda falha recebe um ID, impacto, evidência, causa confirmada ou hipótese explicitamente marcada, correção, commit/versão e resultado dos testes.
3. Antes de alterar um fluxo crítico, buscar o código atual e registrar o SHA/versão de origem.
4. Depois da alteração, executar verificações estáticas e testes de regressão; quando depender de aparelho/navegador, marcar como PENDENTE DE TESTE REAL.
5. Não registrar senhas, palavras-chave, PINs, tokens, códigos de ativação, chaves ou dados pessoais nos logs.
6. Não desativar autenticação nem expor dados de clientes para contornar falhas.
7. Mudanças em arquivos diferentes devem ser sequenciais quando houver dependência de SHA.
8. Toda entrega informa separadamente: código salvo, implantação confirmada, testes executados e limitações.

## Estrutura
- `INCIDENTES.md`: histórico cronológico de defeitos e correções.
- `REGRESSAO.md`: testes que devem ser repetidos após mudanças.
- `DEBUG.md`: padrão de diagnóstico e coleta segura de evidências.

## Critério de encerramento
Um incidente só pode ser marcado como RESOLVIDO após:
- causa raiz confirmada;
- correção aplicada;
- teste funcional positivo no caminho principal;
- teste negativo de segurança;
- regressão dos fluxos relacionados;
- evidência da versão implantada.
