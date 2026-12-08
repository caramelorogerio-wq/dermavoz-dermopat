import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

const EMAIL = "dermopat@dermopat.pt";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — DermOpat Macroscopia" },
      {
        name: "description",
        content:
          "Como a DermOpat Macroscopia trata os dados pessoais: princípio de zero retenção, voz e IA, prestadores, prazos e direitos RGPD.",
      },
      { property: "og:title", content: "Política de Privacidade — DermOpat Macroscopia" },
      {
        property: "og:description",
        content: "Sessão efémera e zero retenção de dados clínicos. Saiba como tratamos os seus dados.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacidade,
});

function Seccao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-foreground">{titulo}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function Tabela({ cabecalho, linhas }: { cabecalho: string[]; linhas: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            {cabecalho.map((c) => (
              <th key={c} className="border-b border-border p-2 font-semibold text-foreground">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.join("|")}>
              {l.map((c, i) => (
                <td key={i} className="border-b border-border p-2 align-top">{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Privacidade() {
  const mail = <a className="text-primary underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>;
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-primary">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-6 py-5">
          <ShieldCheck className="size-6 text-primary-foreground" />
          <Link to="/" className="text-lg font-semibold text-primary-foreground">DermOpat Macroscopia</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-10 px-6 py-12">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Política de Privacidade</h1>
          <p className="mt-2 text-sm text-muted-foreground">Aplica-se o Regulamento (UE) 2016/679 (RGPD) e a Lei n.º 58/2019.</p>
        </div>

        <Seccao titulo="1. Quem somos">
          <p>Esta política explica como são tratados os dados pessoais na aplicação DermOpat Macroscopia, de ditado clínico em português europeu, destinada a médicos.</p>
          <p>Contacto de privacidade: {mail}</p>
        </Seccao>

        <section className="panel space-y-3 border-l-4 border-l-primary p-6">
          <h2 className="text-xl font-semibold text-foreground">2. Princípio de zero retenção</h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>A aplicação foi desenhada para <strong className="text-foreground">não guardar dados clínicos</strong>. Cada ditado existe apenas durante a sessão de trabalho, na memória do seu navegador.</p>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong className="text-foreground">Áudio:</strong> é enviado apenas para ser transcrito e não é conservado pela aplicação.</li>
              <li><strong className="text-foreground">Texto das amostras:</strong> fica só no ecrã. Não existe arquivo nem histórico de relatórios no servidor.</li>
              <li><strong className="text-foreground">Número da análise:</strong> fica apenas no seu navegador; não é guardado no servidor nem enviado à inteligência artificial. Só aparece no ficheiro Word que descarrega.</li>
              <li><strong className="text-foreground">Exportação:</strong> o ficheiro Word guardado no seu computador é a única cópia. Após exportar, os campos são limpos para o caso seguinte.</li>
              <li><strong className="text-foreground">Fechar ou recarregar a página:</strong> todo o texto desaparece e não pode ser recuperado.</li>
              <li><strong className="text-foreground">Vocabulário:</strong> guardam-se apenas termos médicos isolados que o próprio utilizador adiciona ou que a otimização corrige, sem ligação a doentes.</li>
            </ul>
            <p>A guarda e a segurança do ficheiro exportado passam a ser responsabilidade de quem o descarrega.</p>
          </div>
        </section>

        <Seccao titulo="3. Fase de testes: sem dados de doentes">
          <p>Nesta fase, não é permitido ditar, escrever ou carregar dados de doentes reais: nome, número de utente, de processo ou de exame, data de nascimento ou qualquer descrição clínica de uma pessoa identificável. Devem usar-se apenas casos fictícios.</p>
          <p>Se detetarmos dados de doentes, podemos eliminá-los. Quem os tiver introduzido deve avisar-nos de imediato através de {mail}.</p>
        </Seccao>

        <Seccao titulo="4. Que dados tratamos, para quê e com que fundamento">
          <Tabela
            cabecalho={["Dados", "Finalidade", "Fundamento (art. 6.º RGPD)"]}
            linhas={[
              ["Nome, email e credenciais (ou perfil Google)", "Criar a conta e autenticar", "Execução do contrato (n.º 1, al. b)"],
              ["Voz, transcrições e textos de teste", "Transcrever, rever com IA e exportar", "Execução do contrato (n.º 1, al. b)"],
              ["Termos de vocabulário", "Melhorar a transcrição", "Execução do contrato (n.º 1, al. b)"],
              ["Dados técnicos de acesso e erros", "Segurança e resolução de falhas", "Interesse legítimo (n.º 1, al. f)"],
              ["Mensagens enviadas ao suporte", "Responder a pedidos", "Interesse legítimo (n.º 1, al. f)"],
            ]}
          />
          <p>A voz não é usada para identificar pessoas por reconhecimento biométrico.</p>
        </Seccao>

        <Seccao titulo="5. Voz e inteligência artificial">
          <p>O áudio é enviado para um servidor intermédio da aplicação (Cloudflare Worker), que o remete à API da OpenAI, onde o modelo Whisper faz a transcrição. O texto pode depois ser otimizado por um modelo de IA para corrigir pontuação e terminologia.</p>
          <p>Segundo a documentação da OpenAI, os dados enviados pela API não são usados para treinar modelos, salvo adesão expressa, e os registos de monitorização de abusos podem ser conservados até 30 dias.</p>
          <p>A IA pode errar. O utilizador deve rever sempre o texto. Não são tomadas decisões exclusivamente automatizadas com efeitos sobre pessoas.</p>
        </Seccao>

        <Seccao titulo="6. Com quem partilhamos os dados">
          <p>Não vendemos dados pessoais. Recorremos aos prestadores abaixo e comunicamos dados a autoridades quando a lei o exige.</p>
          <Tabela
            cabecalho={["Prestador", "Função"]}
            linhas={[
              ["Lovable", "Alojamento, base de dados, autenticação e estatísticas de visitas"],
              ["Cloudflare", "Servidor intermédio que encaminha o áudio"],
              ["OpenAI", "Transcrição de voz e otimização do texto"],
              ["Google (só com «Continuar com Google»)", "Autenticação"],
            ]}
          />
          <p>Quando há transferências para fora do Espaço Económico Europeu, aplicam-se as garantias previstas no RGPD. Pode pedir informação através de {mail}.</p>
        </Seccao>

        <Seccao titulo="7. Durante quanto tempo conservamos os dados">
          <Tabela
            cabecalho={["Dados", "Prazo"]}
            linhas={[
              ["Conta", "Enquanto estiver ativa, até ao pedido de eliminação"],
              ["Áudio, transcrições e número da análise", "Não são conservados pela aplicação (zero retenção)"],
              ["Termos de vocabulário", "Até serem apagados pelo utilizador ou a conta ser eliminada"],
            ]}
          />
          <p>Os prestadores indicados na secção 6 podem conservar registos técnicos segundo os seus próprios prazos.</p>
        </Seccao>

        <Seccao titulo="8. Segurança">
          <p>Cada conta só acede aos seus próprios dados. Cada utilizador deve proteger a palavra-passe e terminar a sessão em computadores partilhados. As violações de dados pessoais são comunicadas à CNPD e aos titulares nos termos dos artigos 33.º e 34.º do RGPD.</p>
        </Seccao>

        <Seccao titulo="9. Cookies, armazenamento local e estatísticas">
          <p>Usamos o armazenamento local do navegador apenas para manter a sessão iniciada.</p>
          <p>O nosso prestador de alojamento define um cookie estritamente necessário, que garante que cada página carregada vem da mesma versão do site. Não contém informação sobre si e expira no prazo de 7 dias.</p>
          <p>Contamos estatísticas básicas de visitas: páginas visitadas, origem da visita, país, navegador, sistema operativo, tipo de dispositivo, tempo na página, velocidade e erros. Registamos também os cliques, para todos os visitantes, exceto se o seu navegador enviar um sinal Global Privacy Control. Estas estatísticas não usam cookies, não guardam nada no seu dispositivo, não conservam o endereço IP e não o identificam. Os dados detalhados são mantidos 90 dias e os resumos diários durante um ano. A Lovable recolhe estes dados por nós; a <a className="text-primary underline" href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">política de privacidade da Lovable</a> explica como os trata.</p>
        </Seccao>

        <Seccao titulo="10. Os seus direitos">
          <p>Pode pedir acesso, retificação, apagamento, limitação e portabilidade dos seus dados, e opor-se aos tratamentos baseados em interesse legítimo. Escreva para {mail}. Respondemos no prazo de um mês, prorrogável nos casos previstos no RGPD. Pode ainda reclamar junto da Comissão Nacional de Proteção de Dados (CNPD).</p>
        </Seccao>

        <Seccao titulo="11. Alterações a esta política">
          <p>Publicamos aqui as alterações, com a nova data. As alterações relevantes são comunicadas por email antes de produzirem efeitos.</p>
          <p>Última atualização: 8 de dezembro de 2026.</p>
        </Seccao>
      </main>
    </div>
  );
}
