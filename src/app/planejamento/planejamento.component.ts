import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DropdownChangeEvent, DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxChangeEvent, CheckboxModule } from 'primeng/checkbox';
import {
  FormArray,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ListboxChangeEvent, ListboxModule } from 'primeng/listbox';
import { CommonModule } from '@angular/common';
import { CompetenciaUtil } from '../../util/competencia-util';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { HabilidadeUtil } from '../../util/habilidade-util';
import { InputTextareaModule } from 'primeng/inputtextarea';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CriterioUtil } from '../../util/criterio-util';
import { minimoPreenchidos } from '../../util/functions';
import { startWith } from 'rxjs';
import { MultiSelectChangeEvent, MultiSelectModule } from 'primeng/multiselect';

@Component({
  selector: 'app-planejamento',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    DropdownModule,
    CalendarModule,
    InputNumberModule,
    InputTextModule,
    CommonModule,
    ListboxModule,
    ToastModule,
    InputTextareaModule,
    CheckboxModule,
    MultiSelectModule,
  ],
  templateUrl: './planejamento.component.html',
  styleUrl: './planejamento.component.scss',
  providers: [MessageService],
})
export class PlanejamentoComponent {
  private destroyRef = inject(DestroyRef);
  exibirTodosOsCampos: boolean = false;
  habilidades: any[] = [];
  habilidadesCurriculoDigital: any[] = [];
  habilidadesLinguaPortuguesa: any[] = [];
  habilidadesArtesVisuais: any[] = [];
  habilidadesDanca: any[] = [];
  habilidadesMusica: any[] = [];
  habilidadesTeatro: any[] = [];
  habilidadesRecomposicaoAprendizagem: any[] = [];
  competencias: any[] = [];
  competenciasGerais: any = [];
  competenciasRecomposicao: any[] = [];
  criteriosDeAvaliacao: any[] = [];
  criteriosDeAvaliacaoCurriculoDigital: any[] = [];
  seriesAnosSelecionaveis: any[] = [];
  disciplinas: any[] = [];

  get isEnsinoTecnicoVendas(): boolean {
    return (
      this.serieAno?.value?.includes('Ensino Técnico Integrado em Vendas') ??
      false
    );
  }
  get isEnsinoTecnicoAdministracao(): boolean {
    return (
      this.serieAno?.value?.includes(
        'Ensino Técnico Integrado em Administração',
      ) ?? false
    );
  }
  get isEnsinoTecnicoAgricola(): boolean {
    return this.serieAno?.value?.includes('Ensino Técnico Agrícola') ?? false;
  }
  get isEnsinoFundamental(): boolean {
    return this.serieAno?.value?.includes('Ensino Fundamental') ?? false;
  }
  get isEnsinoMedio(): boolean {
    return this.serieAno?.value?.includes('Ensino Médio') ?? false;
  }

  escolas = [
    {
      label: 'São Lourenço do Oeste',
      value: 'sao-lourenco-do-oeste',
      items: [
        { label: 'EEB Sóror Angélica', value: 'EEB Sóror Angélica' },
        { label: 'CEJA', value: 'CEJA' },
      ],
    },
    {
      label: 'Campo Erê',
      value: 'campo-ere',
      items: [
        {
          label: 'EEB Emílio Garrastazu Médici',
          value: 'EEB Emílio Garrastazu Médici',
        },
        { label: 'EEB Raul Pompéia', value: 'EEB Raul Pompéia' },
        { label: 'CEDUP Campo Erê', value: 'CEDUP Campo Erê' },
      ],
    },
    {
      label: 'São Bernardino',
      value: 'sao-bernardino',
      items: [{ label: 'EEB São Bernardino', value: 'EEB São Bernardino' }],
    },
    {
      label: 'Jupiá',
      value: 'jupia',
      items: [
        {
          label: 'EEB Maria Madalena de Moura Ferro',
          value: 'EEB Maria Madalena de Moura Ferro',
        },
      ],
    },
    {
      label: 'Coronel Martins',
      value: 'coronel-martins',
      items: [
        {
          label: 'EEB Profª Olga Nunes de Abreu',
          value: 'EEB Profª Olga Nunes de Abreu',
        },
      ],
    },
    {
      label: 'Galvão',
      value: 'galvao',
      items: [{ label: 'EEB Verônica Senem', value: 'EEB Verônica Senem' }],
    },
    {
      label: 'Novo Horizonte',
      value: 'novo-horizonte',
      items: [{ label: 'EEB Santa Lúcia', value: 'EEB Santa Lúcia' }],
    },
  ];

  seriesAnos = [
    {
      label: 'Ensino Fundamental - Anos Finais',
      value: 'anos-finais',
      items: [
        { label: '6º Ano', value: '6º Ano, Ensino Fundamental - Anos Finais' },
        { label: '7º Ano', value: '7º Ano, Ensino Fundamental - Anos Finais' },
        { label: '8º Ano', value: '8º Ano, Ensino Fundamental - Anos Finais' },
        { label: '9º Ano', value: '9º Ano, Ensino Fundamental - Anos Finais' },
      ],
    },
    {
      label: 'Ensino Médio',
      value: 'ensino-medio',
      items: [
        { label: '1º Série', value: '1º Série, Ensino Médio' },
        { label: '2º Série', value: '2º Série, Ensino Médio' },
        { label: '3º Série', value: '3º Série, Ensino Médio' },
      ],
    },
    {
      label: 'Ensino Técnico Agrícola',
      value: 'ensino-tecnico',
      items: [
        { label: '1º Série', value: '1º Série, Ensino Técnico Agrícola' },
        { label: '2º Série', value: '2º Série, Ensino Técnico Agrícola' },
        { label: '3º Série', value: '3º Série, Ensino Técnico Agrícola' },
        { label: '4º Série', value: '4º Série, Ensino Técnico Agrícola' },
      ],
    },
    {
      label: 'Ensino Técnico Integrado em Administração',
      value: 'ensino-tecnico-administracao',
      items: [
        {
          label: '1º Série',
          value: '1º Série, Ensino Técnico Integrado em Administração',
        },
        {
          label: '2º Série',
          value: '2º Série, Ensino Técnico Integrado em Administração',
        },
        {
          label: '3º Série',
          value: '3º Série, Ensino Técnico Integrado em Administração',
        },
      ],
    },
    {
      label: 'Ensino Técnico Integrado em Vendas',
      value: 'ensino-tecnico-vendas',
      items: [
        {
          label: '1º Série',
          value: '1º Série, Ensino Técnico Integrado em Vendas',
        },
        {
          label: '2º Série',
          value: '2º Série, Ensino Técnico Integrado em Vendas',
        },
        {
          label: '3º Série',
          value: '3º Série, Ensino Técnico Integrado em Vendas',
        },
      ],
    },
  ];

  instrumentos: any[] = [
    'Prova',
    'Análise de entrevista',
    'Autoavaliação',
    'Dinâmica',
    'Entrevista',
    'Execução de experimento',
    'Interpretação de texto',
    'Pesquisa de campo',
    'Portfólio',
    'Produção de texto',
    'Projeto',
    'Prova oral',
    'Registros no caderno',
    'Relatório',
    'Resolução de exercícios',
    'Seminário',
    'Trabalho',
    'Trabalho de pesquisa',
    'Trabalho prático',
    'P.I/IFA',
  ];

  referencias: any[] = [
    'BRASIL. Ministério da Educação. Base Nacional Comum Curricular. Brasília, 2018.',
    'SANTA CATARINA. Secretaria de Estado da Educação. Currículo base da educação infantil e do ensino fundamental do território catarinense/Estado de Santa Catarina, Secretaria de Estado da Educação. – Florianópolis: Governo do Estado, 2019. 492 p.',
    'SANTA CATARINA. Secretaria de Estado da Educação. Currículo base do ensino médio do território catarinense: caderno 2 –formação geral básica / Secretaria de Estado da Educação. – Florianópolis: Gráfica Coan, 2021.Gráfica Coan, 2021. 205p.',
    'SANTA CATARINA. Secretaria de Estado da Educação. Proposta Curricular de Santa Catarina: formação integral na educação básica/Estado de Santa Catarina, 2014, 192p.',
    'SANTA CATARINA. Governo do Estado. Secretaria de Estado da Educação. Itinerário formativo de aprofundamento das áreas do conhecimento - IFA - Florianópolis, 2026.',
    'SANTA CATARINA. Secretaria de Estado da Educação. Currículo de Educação Digital da Rede Estadual de Santa Catarina – 2026. Florianópolis: Secretaria de Estado da Educação, 2026. 339 p. Disponível em: PDF institucional.',
    'Santa Catarina. Governo do Estado. Secretaria de Estado da Educação. Currículo de Educação Digital da Rede Estadual de Santa Catarina - 2026 / Secretaria de Estado de Educação, 2026.',
    'BRASIL. Ministério da Educação. Base Nacional Comum Curricular: Computação – Complemento à BNCC. Brasília, DF: MEC, 2022. Disponível em: https://www.gov.br/mec/pt-br/escolas-conectadas/arquivos/BNCCComputaoCompletodiagramado.pdf.',
    'OXFORD UNIVERSITY PRESS. Oxford escolar: dicionário de inglês-português e português-inglês. Oxford: Oxford University Press.',
  ];

  recursos: any[] = [
    'Cartaz',
    'Computador',
    'Notícias e Reportagens',
    'Filmes e Documentários',
    'Televisão',
    'Jogos Educativos',
    'Mapas',
    'Lousa Digital',
    'Projetor Multimídia',
    'Quadro branco',
    'Laboratório de Tecnologia',
    'Laboratório Maker',
    'Laboratórios de Área',
    'Utilização de recurso áudio visual',
    'Livros e Revistas Didáticas',
    'Recursos Educacionais Digitais',
    'Músicas',
    'Quadra poliesportiva',
    'Quadra de areia',
    'Materiais esportivos',
    'Balança e fita métrica',
    'Biblioteca',
    'Horta ou jardins',
    'Auditório',
    'Caixa de som',
    'Dicionário',
  ];

  areasCeja = [
    'Linguagens e suas Tecnologias',
    'Matemática e suas Tecnologias',
    'Ciências da Natureza e suas Tecnologias',
    'Ciências Humanas e Sociais Aplicadas',
  ];

  datasSelecionaveis: any[] = [
    '1º - De 15/02/2027 até 14/03/2027',
    '2º - De 15/03/2027 até 11/04/2027',
    '3º - De 12/04/2027 até 09/05/2027',
    '4º - De 10/05/2027 até 06/06/2027',
    '5º - De 07/06/2027 até 04/07/2027',
    '6º - De 05/07/2027 até 21/07/2027',
    '7º (RECESSO) - De 22/07/2027 até 01/08/2027',
    '8º - De 02/08/2027 até 29/08/2027',
    '9º - De 30/08/2027 até 26/09/2027',
    '10º - De 27/09/2027 até 24/10/2027',
    '11º - De 25/10/2027 até 22/11/2027',
    '12º - De 23/11/2027 até 22/12/2027',
  ];

  ngOnInit() {
    this.quantidadeAulas.valueChanges
      .pipe(
        startWith(this.quantidadeAulas.value),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((qtd) => this.ajustarCaminho(Number(qtd) || 0));
  }

  private ajustarCaminho(qtd: number) {
    const arr = this.planejamentoForm.get('caminhoMetodologico') as FormArray<
      FormControl<string>
    >;
    qtd = Math.max(0, Math.min(qtd, 100)); // limite de segurança

    // adiciona os que faltam (mantém o que já foi digitado)
    while (arr.length < qtd) {
      arr.push(
        new FormControl('', {
          nonNullable: true,
          validators: [Validators.required],
        }),
      );
    }
    // remove os que sobram
    while (arr.length > qtd) {
      arr.removeAt(arr.length - 1);
    }
  }

  private readonly recursoValidator = minimoPreenchidos(
    ['recurso', 'outrosRecursos'],
    1,
    'recursoObrigatorio',
  );

  private readonly referenciaValidator = minimoPreenchidos(
    ['referencia', 'outrasReferencias'],
    1,
    'referenciaObrigatoria',
  );

  planejamentoForm: FormGroup = new FormGroup(
    {
      escola: new FormControl(undefined, Validators.required),
      data: new FormControl(undefined, Validators.required),
      serieAno: new FormControl(undefined, Validators.required),
      disciplina: new FormControl(),
      professor: new FormControl(undefined, Validators.required),
      quantidadeAulas: new FormControl(1, [
        Validators.required,
        Validators.min(1),
      ]),
      competencia: new FormControl(),
      competenciaRecomposicao: new FormControl(),
      habilidade: new FormControl(),
      habilidadeLinguaPortuguesa: new FormControl(),
      habilidadeCurriculoDigital: new FormControl(),
      habilidadeArtesVisuais: new FormControl(),
      habilidadeDanca: new FormControl(),
      habilidadeMusica: new FormControl(),
      habilidadeTeatro: new FormControl(),
      objetoConhecimento: new FormControl(undefined, [
        Validators.required,
        Validators.minLength(1),
      ]),
      objetoConhecimentoRecomposicao: new FormControl(),
      caminhoMetodologico: new FormArray<FormControl<string>>([]),
      recomposicaoAprendizagem: new FormControl(),
      adaptacaoCurricular: new FormControl('', Validators.required),
      naoPossuiAdaptacaoCurricular: new FormControl(false),
      recurso: new FormControl(),
      outrosRecursos: new FormControl(),
      criteriosAvaliacao: new FormControl(),
      criteriosAvaliacaoCurriculoDigital: new FormControl(),
      instrumento: new FormControl(undefined, [
        Validators.required,
        Validators.minLength(1),
      ]),
      referencia: new FormControl(),
      outrasReferencias: new FormControl(),
    },
    {
      validators: [this.referenciaValidator, this.recursoValidator],
    },
  );

  constructor(private messageService: MessageService) {}

  get escola() {
    return this.planejamentoForm.get('escola')!;
  }
  get data() {
    return this.planejamentoForm.get('data')!;
  }
  get serieAno() {
    return this.planejamentoForm?.get('serieAno')!;
  }
  get disciplina() {
    return this.planejamentoForm.get('disciplina')!;
  }
  get competencia() {
    return this.planejamentoForm.get('competencia')!;
  }
  get competenciaRecomposicao() {
    return this.planejamentoForm.get('competenciaRecomposicao')!;
  }
  get habilidade() {
    return this.planejamentoForm.get('habilidade')!;
  }
  get outrasHabilidades() {
    return this.planejamentoForm.get('outrasHabilidades')!;
  }
  get outrosCriterios() {
    return this.planejamentoForm.get('outrosCriterios')!;
  }
  get instrumento() {
    return this.planejamentoForm.get('instrumento')!;
  }
  get professor() {
    return this.planejamentoForm.get('professor')!;
  }
  get quantidadeAulas() {
    return this.planejamentoForm.get('quantidadeAulas')!;
  }
  get adaptacaoCurricular() {
    return this.planejamentoForm.get('adaptacaoCurricular')!;
  }
  get naoPossuiAdaptacaoCurricular() {
    return this.planejamentoForm.get('naoPossuiAdaptacaoCurricular')!;
  }
  get habilidadeLinguaPortuguesa() {
    return this.planejamentoForm.get('habilidadeLinguaPortuguesa')!;
  }
  get habilidadeCurriculoDigital() {
    return this.planejamentoForm.get('habilidadeCurriculoDigital')!;
  }
  get habilidadeArtesVisuais() {
    return this.planejamentoForm.get('habilidadeArtesVisuais')!;
  }
  get habilidadeDanca() {
    return this.planejamentoForm.get('habilidadeDanca')!;
  }
  get habilidadeMusica() {
    return this.planejamentoForm.get('habilidadeMusica')!;
  }
  get habilidadeTeatro() {
    return this.planejamentoForm.get('habilidadeTeatro')!;
  }
  get recomposicaoAprendizagem() {
    return this.planejamentoForm.get('recomposicaoAprendizagem')!;
  }
  get objetoConhecimento() {
    return this.planejamentoForm.get('objetoConhecimento')!;
  }
  get objetoConhecimentoRecomposicao() {
    return this.planejamentoForm.get('objetoConhecimentoRecomposicao')!;
  }
  get caminhoMetodologico(): FormArray<FormControl<string>> {
    return this.planejamentoForm.get('caminhoMetodologico') as FormArray<
      FormControl<string>
    >;
  }
  get outrosRecursos() {
    return this.planejamentoForm.get('outrosRecursos')!;
  }
  get criteriosAvaliacao() {
    return this.planejamentoForm.get('criteriosAvaliacao')!;
  }
  get criteriosAvaliacaoCurriculoDigital() {
    return this.planejamentoForm.get('criteriosAvaliacaoCurriculoDigital')!;
  }
  get competenciaGeral() {
    return this.planejamentoForm.get('competenciaGeral');
  }
  get areaCeja() {
    return this.planejamentoForm.get('areaCeja');
  }
  get temaGerador() {
    return this.planejamentoForm.get('temaGerador');
  }
  get questaoMotriz() {
    return this.planejamentoForm.get('questaoMotriz');
  }
  get areaLinguagens() {
    return this.planejamentoForm.get('areaLinguagens');
  }
  get areaMatematica() {
    return this.planejamentoForm.get('areaMatematica');
  }
  get areaCienciasNatureza() {
    return this.planejamentoForm.get('areaCienciasNatureza');
  }
  get areaCienciasHumanas() {
    return this.planejamentoForm.get('areaCienciasHumanas');
  }

  exibirOsCampos() {
    if (
      this.escola.invalid ||
      this.data.invalid ||
      this.serieAno.invalid ||
      this.disciplina.invalid ||
      this.professor.invalid ||
      this.quantidadeAulas.invalid
    ) {
      Object.values(this.planejamentoForm.controls).forEach((c) => {
        c.markAsDirty();
        c.markAsTouched();
      });
      return;
    }
    this.exibirTodosOsCampos = true;
  }

  onChangeEscola(event: DropdownChangeEvent) {
    //Sóror e Cedup não tem EF
    if (event.value?.includes('EEB Sóror Angélica')) {
      this.seriesAnosSelecionaveis = [
        this.seriesAnos[1],
        this.seriesAnos[3],
        this.seriesAnos[4],
      ];
    } else if (event.value?.includes('CEDUP')) {
      this.seriesAnosSelecionaveis = [this.seriesAnos[1], this.seriesAnos[2]];
    } else if (event.value?.includes('EEB Emílio Garrastazu Médici')) {
      this.seriesAnosSelecionaveis = [
        this.seriesAnos[0],
        this.seriesAnos[1],
        this.seriesAnos[3],
      ];
    } else {
      this.seriesAnosSelecionaveis = [this.seriesAnos[0], this.seriesAnos[1]];
    }

    if (event.value?.includes('CEDUP')) {
      this.recursos.push(
        ...[
          'Animais para demonstração',
          'Colmeias (abelhas com e sem ferrão)',
          'Implementos e máquinas agrícolas',
          'Instrumentos para coleta de materiais para análise (química, física, bromatológica)',
        ],
      );
      this.recursos = [...this.recursos];
    } else {
      this.recursos = this.recursos.slice(0, 26);
    }

    if (event.value?.includes('CEJA')) {
      this.serieAno.setValue(undefined);
      this.disciplina.setValue(undefined);
      this.competencia.setValue(undefined);
      this.competencia.removeValidators(Validators.required);
      this.disciplina.removeValidators(Validators.required);
      this.criteriosAvaliacao.removeValidators([
        Validators.required,
        Validators.minLength(1),
      ]);
      this.objetoConhecimento.removeValidators(Validators.required);
      this.planejamentoForm.addControl(
        'areaCeja',
        new FormControl(undefined, Validators.required),
      );
      this.planejamentoForm.addControl(
        'questaoMotriz',
        new FormControl(undefined, Validators.required),
      );
      this.planejamentoForm.addControl(
        'temaGerador',
        new FormControl(undefined, Validators.required),
      );
      this.planejamentoForm.removeValidators(this.recursoValidator);

      this.planejamentoForm.addControl('areaLinguagens', new FormControl());
      this.planejamentoForm.addControl('areaMatematica', new FormControl());
      this.planejamentoForm.addControl(
        'areaCienciasNatureza',
        new FormControl(),
      );

      this.planejamentoForm.addControl(
        'areaCienciasHumanas',
        new FormControl(),
      );
    } else {
      this.criteriosAvaliacao.addValidators([
        Validators.required,
        Validators.minLength(1),
      ]);
      this.disciplina.addValidators(Validators.required);
      this.competencia.addValidators(Validators.required);
      this.objetoConhecimento.addValidators(Validators.required);
      this.planejamentoForm.removeControl('areaCeja');
      this.planejamentoForm.removeControl('questaoMotriz');
      this.planejamentoForm.removeControl('temaGerador');
      this.planejamentoForm.removeControl('areaCienciasHumanas');
      this.planejamentoForm.removeControl('areaCienciasNatureza');
      this.planejamentoForm.removeControl('areaMatematica');
      this.planejamentoForm.removeControl('areaLinguagens');
    }
    this.planejamentoForm.updateValueAndValidity();
  }

  onChangeSerieAnos(event: DropdownChangeEvent) {
    this.disciplina.setValue(undefined);
    this.disciplina.updateValueAndValidity();
    if (event?.value?.includes('Anos Finais')) {
      this.disciplinas = [
        { label: 'Língua Portuguesa', value: 'Língua Portuguesa' },
        { label: 'Artes', value: 'Artes' },
        { label: 'Educação Física', value: 'Educação Física' },
        { label: 'Língua Inglesa', value: 'Língua Inglesa' },
        { label: 'Matemática', value: 'Matemática' },
        { label: 'Ciências', value: 'Ciências' },
        { label: 'Geografia', value: 'Geografia' },
        { label: 'História', value: 'História' },
        { label: 'Ensino Religioso', value: 'Ensino Religioso' },
      ];
    } else if (event?.value?.includes('Ensino Médio')) {
      this.disciplinas = [
        {
          label: 'Linguagens e suas Tecnologias',
          value: 'linguagens',
          items: [
            {
              label: 'Língua Portuguesa',
              value: 'Língua Portuguesa, Linguagens e suas Tecnologias',
            },
            {
              label: 'Língua Inglesa',
              value: 'Língua Inglesa, Linguagens e suas Tecnologias',
            },
            { label: 'Arte', value: 'Arte, Linguagens e suas Tecnologias' },
            {
              label: 'Educação Física',
              value: 'Educação Física, Linguagens e suas Tecnologias',
            },
            {
              label: 'Lingua Estrangeira/Espanhol',
              value:
                'Lingua Estrangeira/Espanhol, Linguagens e suas Tecnologias',
            },
          ],
        },
        {
          label: 'Matemática e suas Tecnologias',
          value: 'matematica',
          items: [
            {
              label: 'Matemática',
              value: 'Matemática, Matemática e suas Tecnologias',
            },
          ],
        },
        {
          label: 'Ciências da Natureza e suas Tecnologias',
          value: 'ciencias-da-natureza',
          items: [
            {
              label: 'Biologia',
              value: 'Biologia, Ciências da Natureza e suas Tecnologias',
            },
            {
              label: 'Física',
              value: 'Física, Ciências da Natureza e suas Tecnologias',
            },
            {
              label: 'Química',
              value: 'Química, Ciências da Natureza e suas Tecnologias',
            },
          ],
        },
        {
          label: 'Ciências Humanas e Sociais Aplicadas',
          value: 'ciencias-humanas-e-sociais-aplicadas',
          items: [
            {
              label: 'Geografia',
              value: 'Geografia, Ciências Humanas e Sociais Aplicadas',
            },
            {
              label: 'História',
              value: 'História, Ciências Humanas e Sociais Aplicadas',
            },
            {
              label: 'Filosofia',
              value: 'Filosofia, Ciências Humanas e Sociais Aplicadas',
            },
            {
              label: 'Sociologia',
              value: 'Sociologia, Ciências Humanas e Sociais Aplicadas',
            },
          ],
        },
      ];
    } else if (event?.value?.includes('Ensino Técnico Agrícola')) {
      if (event?.value?.startsWith('1')) {
        this.disciplinas = [
          {
            label: 'Administração e Economia Rural',
            value: {
              disciplina: 'Administração e Economia Rural',
              competenciasGerais: [20, 21],
            },
          },
          {
            label: 'Agricultura',
            value: { disciplina: 'Agricultura', competenciasGerais: [1] },
          },
          {
            label: 'Criações',
            value: { disciplina: 'Criações', competenciasGerais: [11, 12] },
          },
          {
            label: 'Culturas Anuais',
            value: { disciplina: 'Culturas Anuais', competenciasGerais: [2] },
          },
          {
            label: 'Fruticultura',
            value: { disciplina: 'Fruticultura', competenciasGerais: [4] },
          },
          {
            label: 'Laboratório de Práticas Agropecuárias',
            value: {
              disciplina: 'Laboratório de Práticas Agropecuárias',
              competenciasGerais: [23],
            },
          },
          {
            label: 'Olericultura',
            value: { disciplina: 'Olericultura', competenciasGerais: [3] },
          },
          {
            label: 'Silvicultura e Paisagismo',
            value: {
              disciplina: 'Silvicultura e Paisagismo',
              competenciasGerais: [5, 6, 7],
            },
          },
          {
            label: 'Zootecnia',
            value: { disciplina: 'Zootecnia', competenciasGerais: [10] },
          },
        ];
      } else if (event?.value?.startsWith('2')) {
        this.disciplinas = [
          {
            label: 'Administração e Economia Rural',
            value: {
              disciplina: 'Administração e Economia Rural',
              competenciasGerais: [19, 20, 21],
            },
          },
          {
            label: 'Agricultura',
            value: { disciplina: 'Agricultura', competenciasGerais: [1] },
          },
          {
            label: 'Criações',
            value: { disciplina: 'Criações', competenciasGerais: [11, 12] },
          },
          {
            label: 'Culturas Anuais',
            value: { disciplina: 'Culturas Anuais', competenciasGerais: [2] },
          },
          {
            label: 'Fruticultura',
            value: { disciplina: 'Fruticultura', competenciasGerais: [4] },
          },
          {
            label: 'Indústrias Rurais',
            value: {
              disciplina: 'Indústrias Rurais',
              competenciasGereais: [18],
            },
          },
          {
            label: 'Irrigação e Drenagem',
            value: {
              disciplina: 'Irrigação e Drenagem',
              competenciasGerais: [15],
            },
          },
          {
            label: 'Laboratório de Práticas Agropecuárias',
            value: {
              disciplina: 'Laboratório de Práticas Agropecuárias',
              competenciasGerais: [23],
            },
          },
          {
            label: 'Olericultura',
            value: { disciplina: 'Olericultura', competenciasGerais: [3] },
          },
          {
            label: 'Zootecnia',
            value: { disciplina: 'Zootecnia', competenciasGerais: [9, 10] },
          },
        ];
      } else if (event?.value?.startsWith('3')) {
        this.disciplinas = [
          {
            label: 'Administração e Economia Rural',
            value: {
              disciplina: 'Administração e Economia Rural',
              competenciasGerais: [19, 20, 21],
            },
          },
          {
            label: 'Construção e Instalação',
            value: {
              disciplina: 'Construção e Instalação',
              competenciasGerais: [16],
            },
          },
          {
            label: 'Criações',
            value: { disciplina: 'Criações', competenciasGerais: [13] },
          },
          {
            label: 'Culturas Anuais',
            value: { disciplina: 'Culturas Anuais', competenciasGerais: [2] },
          },
          {
            label: 'Defesa Sanitária Vegetal',
            value: {
              disciplina: 'Defesa Sanitária Vegetal',
              competenciasGerais: [8],
            },
          },
          {
            label: 'Deontologia Rural',
            value: {
              disciplina: 'Deontologia Rural',
              competenciasGerais: [22],
            },
          },
          {
            label: 'Desenho e Topografia',
            value: {
              disciplina: 'Desenho e Topografia',
              competenciasGerais: [17],
            },
          },
          {
            label: 'Laboratório de Práticas Agropecuárias',
            value: {
              disciplina: 'Laboratório de Práticas Agropecuárias',
              competenciasGerais: [23],
            },
          },
          {
            label: 'Mecanização Agrícola',
            value: {
              disciplina: 'Mecanização Agrícola',
              competenciasGerais: [14],
            },
          },
          {
            label: 'Zootecnia',
            value: { disciplina: 'Zootecnia', competenciasGerais: [10] },
          },
          //adicionar as da grade antiga
          {
            label: 'Cultura',
            value: { disciplina: 'Cultura', competenciasGerais: [2] },
          },
          {
            label: 'Indústrias Rurais',
            value: {
              disciplina: 'Indústrias Rurais',
              competenciasGerais: [18],
            },
          },
          {
            label: 'Administração e Extensão Rural',
            value: {
              disciplina: 'Administração e Extensão Rural',
              competenciasGerais: [20, 21],
            },
          },
        ];
      } else if (event?.value?.startsWith('4')) {
        this.disciplinas = [
          {
            label: 'Estágio Curricular Obrigatório',
            value: {
              disciplina: 'Estágio Curricular Obrigatório',
              competenciasGerais: [24],
            },
          },
        ];
      }
    } else if (
      event?.value?.includes('Ensino Técnico Integrado em Administração')
    ) {
      if (event?.value?.startsWith('1')) {
        this.disciplinas = [
          { label: 'Administração', value: 'Administração' },
          { label: 'Direito', value: 'Direito' },
          { label: 'Economia', value: 'Economia' },
          { label: 'Contabilidade', value: 'Contabilidade' },
        ];
      } else if (event?.value?.startsWith('2')) {
        this.disciplinas = [
          { label: 'Gestão de Pessoas', value: 'Gestão de Pessoas' },
          { label: 'Gestão da Qualidade', value: 'Gestão da Qualidade' },
          { label: 'Empreendedorismo', value: 'Empreendedorismo' },
          { label: 'Marketing', value: 'Marketing' },
        ];
      } else if (event?.value?.startsWith('3')) {
        this.disciplinas = [
          {
            label: 'Práticas em Rotinas Administrativas',
            value: 'Práticas em Rotinas Administrativas',
          },
          { label: 'Gestão Financeira', value: 'Gestão Financeira' },
          { label: 'Gestão da Produção', value: 'Gestão da Produção' },
        ];
      }
    } else if (event?.value?.includes('Ensino Técnico Integrado em Vendas')) {
      if (event?.value?.startsWith('1')) {
        this.disciplinas = [
          { label: 'Empreendedorismo', value: 'Empreendedorismo' },
          { label: 'Gestão de Vendas I', value: 'Gestão de Vendas I' },
          { label: 'Gestão Empresarial I', value: 'Gestão Empresarial I' },
          {
            label: 'Tecnologia da Informação',
            value: 'Tecnologia da Informação',
          },
        ];
      } else if (event?.value?.startsWith('2')) {
        this.disciplinas = [
          { label: 'Gestão de Vendas II', value: 'Gestão de Vendas II' },
          { label: 'Gestão Financeira', value: 'Gestão Financeira' },
          { label: 'Legislação Comercial', value: 'Legislação Comercial' },
          { label: 'Logística', value: 'Logística' },
        ];
      } else if (event?.value?.startsWith('3')) {
        this.disciplinas = [
          { label: 'Gestão Empresarial II', value: 'Gestão Empresarial II' },
          { label: 'Gestão Financeira II', value: 'Gestão Financeira II' },
          { label: 'Projetos', value: 'Projetos' },
        ];
      }
    } else {
      this.disciplinas = [];
    }

    if (event?.value?.includes('Ensino Técnico Agrícola')) {
      this.planejamentoForm.addControl('outrasHabilidades', new FormControl());
      this.planejamentoForm.addControl('outrosCriterios', new FormControl());
    } else {
      this.planejamentoForm.removeControl('outrasHabilidades');
      this.planejamentoForm.removeControl('outrosCriterios');
    }

    //Preencher opções Habilidades do currículo digital
    //Como começou a ser implmentado agora apenas o sexto e sétimo ano estão no tempo correto.
    if (event?.value?.includes('6º Ano')) {
      this.habilidadesCurriculoDigital =
        HabilidadeUtil.habilidadesCurriculoDigital.filter(
          (t) => t.Serie == '6º Ano',
        );
      return;
    } else {
      this.habilidadesCurriculoDigital =
        HabilidadeUtil.habilidadesCurriculoDigital.filter(
          (t) => t.Serie == '7º Ano',
        );
    }

    if (event?.value?.includes('Ensino Técnico Agrícola')) {
      if (event?.value?.includes('1º Ano')) {
        this.referencias.push(
          'CASTRO, F. S.; VASCONCELOS, P. R. Zootecnia e produção de ruminantes e não ruminantes. Porto Alegre: SAGAH, 2019.',
        );
        this.referencias.push(
          'CONEA. A proposta catarinense para o ensino técnico agrícola no Brasil. Conselho Estadual de Ensino Agrícola de Santa Catarina (CONEA). ',
        );
        this.referencias.push(
          'CONSELHO ESTADUAL DE ENSINO AGRÍCOLA DE SANTA CATARINA (CONEA) (Org.). A proposta catarinense para o ensino Técnico Agrícola no Brasil. Blumenau, SC: IFC, 2018. 256 p. ISBN 978-85-5644-018-1.',
        );
        this.referencias.push(
          'EMPRESA DE PESQUISA AGROPECUÁRIA E EXTENSÃO RURAL DE SANTA CATARINA (EPAGRI). Fruticultura: relatórios e indicadores regionais da fruticultura catarinense. Florianópolis: Epagri/Cepa, 2026. Disponível em: Portal Epagri/Cepa - Fruticultura.',
        );
        this.referencias.push(
          'FACHINELLO, José Carlos; NACHTIGAL, Jair Costa; KERSTEN, Elio. Fruticultura: fundamentos e práticas. Pelotas: Editora UFPel, 2008. Disponível em: Repositório UFPel - Livro Fruticultura Geral.',
        );
        this.referencias.push(
          'FAILS, A. D.; MAGEE, C. Frandson: anatomia e fisiologia dos animais de produção. 8. ed. Rio de Janeiro: Guanabara Koogan, 2019.',
        );
        this.referencias.push(
          'FERREIRA, Marcos David (Ed.). Colheita e beneficiamento de frutas e hortaliças. São Carlos: Embrapa Instrumentação Agropecuária, 2008. Disponível em: Repositório Alice Embrapa - Colheita e Beneficiamento.',
        );
        this.referencias.push(
          'KICHEL, Armindo Neivo et al. Diagnóstico para o planejamento da propriedade. Campo Grande: Embrapa Gado de Corte, 2011.(Documentos, 183). Disponível em: Infoteca-e Embrapa – Documentos 183. Acesso em: 24 nov. 2026.',
        );
        this.referencias.push(
          'Manual de horticultura orgânica. Souza, Jacimar Luis. 2ª edição. Aprenda fácil Editora.  Viçosa MG 834 p.  2006.',
        );
        this.referencias.push(
          'MEDEIROS, Flávio Benilton da Silva. Economia e administração rural. Londrina: Editora e Distribuidora Educacional S.A., 2019. Disponível em: Repositório KLS - Economia e Administração Rural. Acesso em: 24 nov. 2026.',
        );
        this.referencias.push(
          'Produção de mudas de hortaliças. Borne, Henrique Boni. Editora Agropecuária. 139 p. 1999.  Brasília, 2018.',
        );
        this.referencias.push(
          'SERVIÇO NACIONAL DE APRENDIZAGEM RURAL (SENAR). Gestão rural: planejamento, organização, direção e controle de propriedades rurais. Curitiba: FAEP/SENAR-PR, 2023. Disponível em: Sistema FAEP - Cartilha Gestão Rural. Acesso em: 24 nov. 2026.',
        );
        this.referencias.push(
          'Sistema de plantio direto de hortaliças. Organizadores;Jamil Abdalla Fayad, Valdemar Ari, Jucinei José Comin, Álvaro Luiz Mafra, Darlan Rodrigo Marqhesi. 1 ediçãoSão Paulo-SP. Expressão popular 2029 432 p.',
        );
        this.referencias = this.referencias;
      }
      if (event?.value?.includes('2º Ano')) {
        this.referencias.push(
          'BERNARDO, Salassier; MANTOVANI, Everardo Chartuni; SILVA, Demetrius David da; SOARES, Antônio Alves. Manual de irrigação. 9. ed. Viçosa: Editora UFV, 2019. Disponível em: Editora UFV - Manual de Irrigação.',
        );
        this.referencias.push(
          'COELHO, Eugênio Ferreira; COELHO FILHO, Maurício Antônio; OLIVEIRA, Sérgio Luiz de. Métodos de irrigação e quimigação. Cruz das Almas: Embrapa Mandioca e Fruticultura, 2007. (Circular Técnica, 86). Disponível em: Infoteca-e Embrapa - Circular Técnica 86.',
        );
        this.referencias.push(
          'CONSELHO ESTADUAL DE ENSINO AGRÍCOLA DE SANTA CATARINA (CONEA) (Org.). A proposta catarinense para o ensino Técnico Agrícola no Brasil. Blumenau, SC: IFC, 2018. 256 p. ISBN 978-85-5644-018-1.',
        );
        this.referencias.push(
          'FERREIRA, Valber Mendes. Irrigação e drenagem. Teresina: Instituto Federal do Piauí (IFPI) / Rede e-Tec Brasil, 2011. Disponível em: Biblioteca AGPTEA - Irrigação e Drenagem.',
        );
        this.referencias.push(
          'Manual de Entomologia Agrícola. Gallo, Domingos. Editora Agronômica Ceres, 1988. 649 p.',
        );
        this.referencias.push(
          'Manual de horticultura orgânica. Souza, Jacimar Luis. 2ª edição. Aprenda fácil Editora.  Viçosa MG 834 p.  2006.',
        );
        this.referencias.push(
          'Sistema de plantio direto de hortaliças. Organizadores;Jamil Abdalla Fayad, Valdemar Ari, Jucinei José Comin, Álvaro Luiz Mafra, Darlan Rodrigo Marqhesi. 1 ediçãoSão Paulo-SP  Expressão popular 2029 432 p.',
        );
        this.referencias = this.referencias;
      }
      if (event?.value?.includes('3º Ano')) {
        this.referencias.push(
          'ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS (ABNT). ABNT NBR 13133: execução de levantamento topográfico — procedimento. 2. ed. Rio de Janeiro: ABNT, 2021. Disponível em: Catálogo ABNT – NBR 13133.',
        );
        this.referencias.push(
          'BORGES, Gladstone Carrijo; NASCIMENTO, Márcio de Souza. Apostila de desenho técnico. Curitiba: Universidade Federal do Paraná (UFPR), 2014. Disponível em: Repositório UFPR - Apostila de Desenho Técnico.',
        );
        this.referencias.push(
          'Callado Antônio André Cunha; Agronegócio, 3 edição São Paulo – SP Editora Atlas S.A. 2011 203 p.',
        );
        this.referencias.push(
          'Compêndio de defensivos Agrícolas Andrei Edmondo; 8 edição São Paulo-SP 2009 Organizações Andrei editor Ltda. 1378 p.',
        );
        this.referencias.push(
          'CONSELHO ESTADUAL DE ENSINO AGRÍCOLA DE SANTA CATARINA (CONEA) (Org.). A proposta catarinense para o ensino Técnico Agrícola no Brasil. Blumenau, SC: IFC, 2018. 256 p. ISBN 978-85-5644-018-1.',
        );
        this.referencias.push(
          'Economia Agrícola; Principios Basicos e Aplicações Judas Tadeu Grassi Mendes Curitiba  scientia et labor 1989 ;399p',
        );
        this.referencias.push(
          'MACHADO JÚNIOR, José. Topografia e agricultura de precisão. [S.l.]: Biblioteca AGPTEA, [202-]. Disponível em: Biblioteca AGPTEA - Topografia e Agricultura de Precisão.',
        );
        this.referencias.push(
          'Manual de Fitopatologia. Filho, Armando Bergamim. Editora Agronômica Ceres. 1995. 919 P.  Manual de Entomologia Agrícola. Gallo, Domingos. Editora Agronômica Ceres, 1988. 649 p.',
        );
        this.referencias.push(
          'O novo Rural Brasileiro; Novas atividades V.6 José Graziano silva, Brasília DF 2004, editor Embrapa 308 p.',
        );
        this.referencias.push(
          'Oliveira Djalma  PInho Rebouças  de, Manual de gestão das cooperativas Sçao Paulo SP, ed. Atlas 2011 5 edição 326 p.',
        );
        this.referencias.push(
          'Véras Neto, Francisco quintilha, Cooperativismo; nova abordagem sócio-jurídica 1 ediççao 2001  Jiruá editota , Curitiba PR 384 p.',
        );
        this.referencias = this.referencias;
      }
      if (event?.value?.includes('4º Ano')) {
        this.referencias.push(
          'CONSELHO ESTADUAL DE ENSINO AGRÍCOLA DE SANTA CATARINA (CONEA) (Org.). A proposta catarinense para o ensino Técnico Agrícola no Brasil. Blumenau, SC: IFC, 2018. 256 p. ISBN 978-85-5644-018-1.',
        );
      }
    } else {
      if (this.referencias.length > 9) {
        this.referencias = this.referencias.slice(0, 9);
      }
    }

    if (this.escola.value == 'CEJA') {
      if (
        event.value &&
        event.value.length > 1 &&
        ((event.value[0].includes('Ensino Fundamental') &&
          event.value[event.value.length - 1].includes('Ensino Médio')) ||
          (event.value[0].includes('Ensino Médio') &&
            event.value[event.value.length - 1].includes('Ensino Fundamental')))
      ) {
        event.value?.pop();
        this.messageService.add({
          severity: 'info',
          detail:
            'Não é permitido incluir Ensino Fundamental e Ensino Médio no mesmo plano de aula.',
          summary: 'Aviso',
        });
      }
    }
  }

  onChangeDisciplina(event: DropdownChangeEvent) {
    this.competencia.setValue(undefined);
    this.competencia.updateValueAndValidity();

    if (this.isEnsinoFundamental) {
      this.competencias = CompetenciaUtil.competenciasAnosFinais;
      this.competencias = this.competencias.filter((t) =>
        event.value?.includes(t.Disciplina),
      );
      this.competencias = this.competencias;

      this.habilidades = HabilidadeUtil.habilidadesAnosFinais;
      this.habilidades = this.habilidades.filter(
        (t) =>
          this.disciplina.value?.includes(t.Disciplina) &&
          t.Codigo.slice(2, 4).includes(this.serieAno.value[0]),
      );

      if (this.disciplina.value?.includes('Arte')) {
        this.habilidadesArtesVisuais =
          HabilidadeUtil.habilidadesAnosFinais.filter(
            (t) =>
              this.disciplina.value?.includes(t.Disciplina) &&
              t.Ano?.includes(this.serieAno.value[0]) &&
              t.AreaArte?.includes('Teatro'),
          );
        this.habilidadesDanca = HabilidadeUtil.habilidadesAnosFinais.filter(
          (t) =>
            this.disciplina.value?.includes(t.Disciplina) &&
            t.Ano?.includes(this.serieAno.value[0]) &&
            t.AreaArte?.includes('Dança'),
        );
        this.habilidadesMusica = HabilidadeUtil.habilidadesAnosFinais.filter(
          (t) =>
            this.disciplina.value?.includes(t.Disciplina) &&
            t.Ano?.includes(this.serieAno.value[0]) &&
            t.AreaArte?.includes('Música'),
        );
        this.habilidadesTeatro = HabilidadeUtil.habilidadesAnosFinais.filter(
          (t) =>
            this.disciplina.value?.includes(t.Disciplina) &&
            t.Ano?.includes(this.serieAno.value[0]) &&
            t.AreaArte?.includes('Teatro'),
        );

        this.planejamentoForm.addValidators(
          minimoPreenchidos(
            [
              'habilidadeArtesVisuais',
              'habilidadeDanca',
              'habilidadeMusica',
              'habilidadeTeatro',
            ],
            1,
            'habilidadeObrigatoria',
          ),
        );
        this.habilidade.removeValidators([
          Validators.required,
          Validators.minLength(1),
        ]);
      } else {
        this.habilidade.addValidators([
          Validators.required,
          Validators.minLength(1),
        ]);
      }
      this.planejamentoForm.updateValueAndValidity();
      this.habilidade.updateValueAndValidity();

      if (this.disciplina.value?.includes('Língua Portuguesa')) {
        const serie = Number(this.serieAno.value[0]);
        const mesmaDisciplina = (t: any) =>
          this.disciplina.value?.includes(t.Disciplina);

        // anos iniciais: sempre todas
        const iniciais =
          HabilidadeUtil.habilidadesAnosIniciais.filter(mesmaDisciplina);

        // anos finais: só as que podem ser de anos anteriores ao selecionado
        const finais = HabilidadeUtil.habilidadesAnosFinais.filter(
          (t) =>
            mesmaDisciplina(t) && this.anoInicialHabilidade(t.Codigo) < serie,
        );

        this.habilidadesRecomposicaoAprendizagem = [...iniciais, ...finais];
      }

      if (this.disciplina.value?.includes('Matemática')) {
        const serie = Number(this.serieAno.value[0]);
        const mesmaDisciplina = (t: any) =>
          this.disciplina.value?.includes(t.Disciplina);

        // anos iniciais: sempre todas
        const iniciais =
          HabilidadeUtil.habilidadesAnosIniciais.filter(mesmaDisciplina);

        // anos finais: só as que podem ser de anos anteriores ao selecionado
        const finais = HabilidadeUtil.habilidadesAnosFinais.filter(
          (t) =>
            mesmaDisciplina(t) && this.anoInicialHabilidade(t.Codigo) < serie,
        );

        this.habilidadesRecomposicaoAprendizagem = [...iniciais, ...finais];
      }

      //Competências de recomposição
      if (this.disciplina.value?.includes('Língua Portuguesa')) {
        this.competenciasRecomposicao =
          CompetenciaUtil.competenciasAnosFinais.filter(
            (t) => t.Disciplina == 'Língua Portuguesa',
          );
      }
      if (this.disciplina.value?.includes('Matemática')) {
        this.competenciasRecomposicao =
          CompetenciaUtil.competenciasAnosFinais.filter(
            (t) => t.Disciplina == 'Matemática',
          );
      }
    } else if (this.isEnsinoMedio) {
      this.competencias = CompetenciaUtil.competenciasEnsinoMedio;
      this.competencias = this.competencias.filter((t) =>
        event.value?.includes(t.Area),
      );
      this.competencias = this.competencias;

      if (this.disciplina.value?.includes('Língua Portuguesa')) {
        this.competenciasRecomposicao =
          CompetenciaUtil.competenciasAnosFinais.filter(
            (t) => t.Disciplina == 'Língua Portuguesa',
          );
        this.competenciasRecomposicao.push(
          ...this.competencias.filter(
            (t) => t.Area == 'Linguagens e suas Tecnologias',
          ),
        );
      }
      if (this.disciplina.value?.includes('Matemática')) {
        this.competenciasRecomposicao =
          CompetenciaUtil.competenciasAnosFinais.filter(
            (t) => t.Disciplina == 'Matemática',
          );
        this.competenciasRecomposicao.push(
          ...this.competencias.filter(
            (t) => t.Area == 'Matemática e suas Tecnologias',
          ),
        );
      }
    }

    if (
      !this.serieAno.value?.includes('Ensino Técnico') &&
      (this.disciplina.value?.includes('Língua Portuguesa') ||
        this.disciplina.value?.includes('Matemática')) &&
      this.escola.value != 'CEJA'
    ) {
      this.recomposicaoAprendizagem.addValidators([
        Validators.required,
        Validators.minLength(1),
      ]);
      this.objetoConhecimentoRecomposicao.addValidators([
        Validators.required,
        Validators.minLength(1),
      ]);
    } else {
      this.recomposicaoAprendizagem.removeValidators([
        Validators.required,
        Validators.minLength(1),
      ]);
      this.objetoConhecimentoRecomposicao.removeValidators([
        Validators.required,
        Validators.minLength(1),
      ]);
    }
    this.recomposicaoAprendizagem.updateValueAndValidity();
    this.objetoConhecimentoRecomposicao.updateValueAndValidity();

    this.competencia.setValue(undefined);
    this.competencia.updateValueAndValidity();
    this.competenciaRecomposicao.setValue(undefined);
    this.competenciaRecomposicao.updateValueAndValidity();
    this.habilidade.setValue(undefined);
    this.habilidade.updateValueAndValidity();
    this.habilidadeLinguaPortuguesa.setValue(undefined);
    this.habilidadeLinguaPortuguesa.updateValueAndValidity();
    this.habilidadeCurriculoDigital.setValue(undefined);
    this.habilidadeCurriculoDigital.updateValueAndValidity();
    this.habilidadeArtesVisuais.setValue(undefined);
    this.habilidadeArtesVisuais.updateValueAndValidity();
    this.habilidadeDanca.setValue(undefined);
    this.habilidadeDanca.updateValueAndValidity();
    this.habilidadeMusica.setValue(undefined);
    this.habilidadeMusica.updateValueAndValidity();
    this.habilidadeTeatro.setValue(undefined);
    this.habilidadeTeatro.updateValueAndValidity();
    this.criteriosAvaliacao.setValue(undefined);
    this.criteriosAvaliacao.updateValueAndValidity();

    //Ajustes CEDUP
    if (this.isEnsinoTecnicoAgricola) {
      this.competenciasGerais =
        CompetenciaUtil.competenciasGeraisTecnicoAgricola.filter((t) =>
          event.value?.competenciasGerais?.includes(t.numero),
        );
      this.planejamentoForm.addControl(
        'competenciaGeral',
        new FormControl(undefined, Validators.required),
      );
      this.competenciaGeral?.setValue(
        this.competenciasGerais.length == 1
          ? [this.competenciasGerais[0]]
          : undefined,
      );
      this.competenciaGeral?.updateValueAndValidity();
      this.onChangeCompetenciaGeral();

      this.habilidades = HabilidadeUtil.habilidadesTecnicoAgricola.filter(
        (t) =>
          this.serieAno.value?.includes(t.ano) &&
          this.disciplina.value?.disciplina
            ?.toUpperCase()
            .includes(t.disciplina),
      );

      //Disciplinas da grade antiga
      if (this.disciplina.value == 'Cultura') {
        this.habilidades = HabilidadeUtil.habilidadesTecnicoAgricola.filter(
          (t) =>
            this.serieAno.value?.includes(t.ano) &&
            this.disciplina.value?.disciplina
              ?.toUpperCase()
              .includes('Culturas Anuais'),
        );
      }
      if (this.disciplina.value == 'Administração e Extensão Rural') {
        this.habilidades = HabilidadeUtil.habilidadesTecnicoAgricola.filter(
          (t) =>
            this.serieAno.value?.includes(t.ano) &&
            this.disciplina.value?.disciplina
              ?.toUpperCase()
              .includes('Administração e Economia Rural'),
        );
      }
    } else {
      this.planejamentoForm.removeControl('competenciaGeral');
    }
  }

  onChangeCompetencia(event: ListboxChangeEvent) {
    if (
      this.serieAno.value?.includes('Ensino Técnico Agrícola') &&
      this.escola.value?.includes('CEDUP')
    ) {
      if (event.value?.length > 3) {
        event.value?.pop();
        this.messageService.add({
          severity: 'info',
          detail: 'Máximo de três competência por plano de aula!',
          summary: 'Aviso',
        });
      }
    } else if (event.value?.length > 2) {
      event.value?.pop();
      this.messageService.add({
        severity: 'info',
        detail: 'Máximo de duas competências por plano de aula!',
        summary: 'Aviso',
      });
    }

    let isEnsinoMedio = this.serieAno.value?.includes('Ensino Médio');
    if (isEnsinoMedio) {
      this.habilidades = HabilidadeUtil.habilidadesEnsinoMedio;

      this.habilidades = this.habilidades.filter(
        (t) =>
          this.disciplina.value?.includes(t.Area) &&
          this.competencia.value
            ?.map((c: any) => c.Numero + '')
            .includes(t.Competencia as number),
      );

      this.habilidadesCurriculoDigital =
        HabilidadeUtil.habilidadesCurriculoDigital.filter(
          (t) => !t.Etapa.includes('Ensino Médio'),
        );

      const numeros = new Set<number>(
        this.competencia.value?.map((c: any) => c.Numero) ?? [],
      );

      this.habilidadesLinguaPortuguesa =
        HabilidadeUtil.habilidadesLinguaPortuguesaEM
          .map((grupo) => ({
            ...grupo,
            items: grupo.items.filter((t) =>
              t.Competencia.some((comp) => numeros.has(comp)),
            ),
          }))
          .filter((grupo) => grupo.items.length > 0);

      this.habilidade.addValidators([
        Validators.required,
        Validators.minLength(1),
      ]);
    }
    this.habilidade.updateValueAndValidity();

    if (
      this.disciplina.value ||
      this.disciplina.value?.includes('Língua Portuguesa')
    ) {
      this.habilidadesRecomposicaoAprendizagem =
        HabilidadeUtil.habilidadesAnosIniciais.filter((t) =>
          t.Disciplina.includes('Língua Portuguesa'),
        );
      this.habilidadesRecomposicaoAprendizagem.push(
        ...HabilidadeUtil.habilidadesAnosFinais.filter((t) =>
          t.Disciplina.includes('Língua Portuguesa'),
        ),
      );
      if (this.serieAno.value[0] > 1) {
        this.habilidadesRecomposicaoAprendizagem.push(
          ...HabilidadeUtil.habilidadesEnsinoMedio.filter(
            (t) =>
              t.Area?.includes('Linguagens e suas Tecnologias') &&
              this.competencia.value
                ?.map((c: any) => c.Numero + '')
                .includes(t.Competencia as unknown as number),
          ),
        );
        const numeros = new Set<number>(
          this.competencia.value?.map((c: any) => c.Numero) ?? [],
        );
        this.habilidadesRecomposicaoAprendizagem.push(
          ...HabilidadeUtil.habilidadesLinguaPortuguesaEM
            .map((grupo) => ({
              ...grupo,
              items: grupo.items.filter((t) =>
                t.Competencia.some((comp) => numeros.has(comp)),
              ),
            }))
            .filter((grupo) => grupo.items.length > 0)
            .flatMap((item) => item.items),
        );
      }
    }

    if (
      this.disciplina.value ||
      this.disciplina.value?.includes('Matemática')
    ) {
      this.habilidadesRecomposicaoAprendizagem =
        HabilidadeUtil.habilidadesAnosIniciais.filter((t) =>
          t.Disciplina.includes('Matemática'),
        );
      this.habilidadesRecomposicaoAprendizagem.push(
        ...HabilidadeUtil.habilidadesAnosFinais.filter((t) =>
          t.Disciplina.includes('Matemática'),
        ),
      );
      if (this.serieAno.value[0] > 1) {
        this.habilidadesRecomposicaoAprendizagem.push(
          ...HabilidadeUtil.habilidadesEnsinoMedio.filter(
            (t) =>
              t.Area?.includes('Matemática') &&
              this.competencia.value
                ?.map((c: any) => c.Numero + '')
                .includes(t.Competencia as unknown as number),
          ),
        );
      }
    }
  }

  onChangeCompetenciaGeral() {
    if (this.competenciaGeral?.value != undefined) {
      this.competencias =
        CompetenciaUtil.competenciaEspecificasTecnicoAgricola.filter((t) =>
          this.competenciaGeral?.value
            ?.map((t: any) => t.numero)
            .includes(t.Numero),
        );
    }
  }

  onChangeHabilidade(event: ListboxChangeEvent) {
    if (this.escola.value != 'CEJA' && event.value?.length > 3) {
      event.value?.pop();
      this.messageService.add({
        severity: 'info',
        detail: 'Máximo de três habilidades por plano de aula!',
        summary: 'Aviso',
      });
    } else if (this.escola.value == 'CEJA' && event.value?.length > 5) {
      event.value?.pop();
      this.messageService.add({
        severity: 'info',
        detail: 'Máximo de cinco habilidades por plano de aula!',
        summary: 'Aviso',
      });
    }

    if (this.serieAno.value?.includes('Ensino Médio')) {
      this.criteriosDeAvaliacao = CriterioUtil.criteriosEnsinoMedio.filter(
        (t) => this.habilidade.value?.some((r: any) => r.Codigo == t.codigo),
      );
    } else if (this.serieAno.value?.includes('Ensino Fundamental')) {
      this.criteriosDeAvaliacao =
        CriterioUtil.criteriosEnsinoFundamental.filter((t) =>
          this.habilidade.value?.some((r: any) => r.Codigo == t.codigo),
        );
    } else if (this.serieAno.value?.includes('Ensino Técnico Agrícola')) {
      this.criteriosDeAvaliacao = CriterioUtil.criteriosTecnicoAgricola.filter(
        (t) => this.habilidade.value?.some((r: any) => r.id == t.habilidade),
      );
    }

    if (
      this.serieAno.value?.includes('Ensino Médio') &&
      this.disciplina.value?.includes('Língua Portuguesa')
    ) {
      this.criteriosDeAvaliacao.push(
        ...CriterioUtil.criteriosEnsinoMedio.filter((t) =>
          this.habilidadeLinguaPortuguesa.value?.some(
            (r: any) => r.Codigo == t.codigo,
          ),
        ),
      );
    }
  }

  onChangeHabilidadeCurriculoDigital(event: ListboxChangeEvent) {
    if (event.value?.length > 2) {
      event.value?.pop();
      this.messageService.add({
        severity: 'info',
        detail: 'Máximo de três habilidades por plano de aula!',
        summary: 'Aviso',
      });
    }

    this.criteriosDeAvaliacaoCurriculoDigital =
      CriterioUtil.criteriosCurriculoDigital.filter((t) =>
        this.habilidadeCurriculoDigital.value?.some(
          (r: any) => r.Codigo == t.codigo,
        ),
      );
  }

  onChangeHabilidadeArte(event: ListboxChangeEvent) {
    if (event.value?.length > 2) {
      event.value?.pop();
      this.messageService.add({
        severity: 'info',
        detail: 'Máximo de quatro habilidades por plano de aula!',
        summary: 'Aviso',
      });
    }

    this.criteriosDeAvaliacao = CriterioUtil.criteriosEnsinoFundamental.filter(
      (t) =>
        this.habilidadeArtesVisuais.value?.some(
          (r: any) => r.Codigo == t.codigo,
        ) ||
        this.habilidadeDanca.value?.some((r: any) => r.Codigo == t.codigo) ||
        this.habilidadeMusica.value?.some((r: any) => r.Codigo == t.codigo) ||
        this.habilidadeTeatro.value?.some((r: any) => r.Codigo == t.codigo),
    );
  }

  onChangeCriterio(event: ListboxChangeEvent) {
    if (event.value?.length > 4) {
      event.value?.pop();
      this.messageService.add({
        severity: 'info',
        detail: 'Máximo de quatro critérios por plano de aula!',
        summary: 'Aviso',
      });
    }
  }

  onChangeInstrumentos() {
    if (this.instrumento.value?.length > 2) {
      this.instrumento.value?.pop();
      this.messageService.add({
        severity: 'info',
        detail: 'Máximo de dois instrumentos de avaliação!',
        summary: 'Aviso',
      });
    }
  }

  onChangeNaoPossuiAdaptacaoCurricular(event: CheckboxChangeEvent) {
    if (event.checked) {
      this.adaptacaoCurricular.removeValidators(Validators.required);
      this.adaptacaoCurricular.setValue('');
      this.adaptacaoCurricular.disable();
    } else {
      this.adaptacaoCurricular.addValidators(Validators.required);
      this.adaptacaoCurricular.enable();
    }
    this.adaptacaoCurricular.updateValueAndValidity();
  }

  onChangeAreaCeja(event: DropdownChangeEvent) {
    if (
      this.serieAno.value &&
      this.serieAno.value[0].includes('Ensino Fundamental')
    ) {
      this.habilidades = HabilidadeUtil.habilidadesAnosFinais.filter(
        (t) =>
          this.serieAno.value
            .map((j: string) => j.substring(0, 2))
            .some((s: string) => t.Ano.includes(s)) &&
          event.value.includes(t.Area),
      );
    }
    if (
      this.serieAno.value &&
      this.serieAno.value[0].includes('Ensino Médio')
    ) {
      this.habilidades = HabilidadeUtil.habilidadesEnsinoMedio.filter((t) =>
        this.areaCeja?.value?.some((a: string) => a == t.Area),
      );
    }
  }

  onChangeData(event: DropdownChangeEvent) {
    if (event.value == '7º (RECESSO) - De 22/07/2027 até 01/08/2027') {
      this.data.setValue(undefined);
      this.messageService.add({
        severity: 'info',
        detail:
          'Para o recesso o plano deve ser preenchido somente no professor online!',
        summary: 'RECESSO',
      });
    }
  }

  async gerarPdf() {
    if (this.planejamentoForm.invalid) {
      Object.values(this.planejamentoForm.controls).forEach((c) => {
        c.markAsDirty();
        c.markAsTouched();
      });
      Object.values(this.caminhoMetodologico.controls).forEach((c) => {
        c.markAsDirty();
        c.markAsTouched();
      });
      if (this.planejamentoForm.hasError('referenciaObrigatoria')) {
        this.messageService.add({
          severity: 'warn',
          detail: 'Referência é obrigatória',
          summary: 'Aviso',
        });
      }
      if (this.planejamentoForm.hasError('recursoObrigatorio')) {
        this.messageService.add({
          severity: 'warn',
          detail: 'Recurso é obrigatório',
          summary: 'Aviso',
        });
      }
      if (this.planejamentoForm.hasError('habilidadeObrigatoria')) {
        this.messageService.add({
          severity: 'warn',
          detail: 'Habilidade é obrigatória',
          summary: 'Aviso',
        });
      }
      return;
    }

    const dados = structuredClone(this.planejamentoForm.getRawValue());

    if (dados.outrasReferencias && dados.outrasReferencias.length > 0) {
      dados.referencia.push(dados.outrasReferencias);
    }

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    doc.setDocumentProperties({ title: 'Plano de Aula' });

    switch (this.escola.value) {
      case 'EEB Sóror Angélica':
        const logo_soror = await this.carregarImagem(
          'assets/img/logos-escolas/soror-angelica.png',
        );
        doc.addImage(logo_soror, 'PNG', 30, 7, 24, 24);
        doc.setFontSize(10);
        doc.text('ESTADO DE SANTA CATARINA', 56, 14);
        doc.text('ESCOLA DE EDUCAÇÃO BÁSICA SÓROR ANGÉLICA', 56, 18);
        doc.text('SÃO LOURENÇO DO OESTE - SC', 56, 22);
        doc.text('Email:', 56, 26);
        doc.setTextColor('#0000FC');
        doc.text('eebsororangelica@sed.sc.gov.br', 67, 26);
        doc.setDrawColor('#0000FF');
        doc.line(
          67,
          26.5,
          68 + doc.getTextWidth('eebsororangelica@sed.sc.gov.br'),
          26.5,
        );
        doc.setTextColor('#000000');
        doc.text('Fone 49 3372 - 1049', 131, 26);
        break;
      case 'EEB Emílio Garrastazu Médici':
        const logo_medici = await this.carregarImagem(
          'assets/img/logos-escolas/medici.png',
        );
        doc.addImage(logo_medici, 'PNG', 14, 7, 146.12, 23.53);
        break;
      case 'EEB Raul Pompéia':
        const logo_pompeia = await this.carregarImagem(
          'assets/img/logos-escolas/pompeia.png',
        );
        doc.addImage(logo_pompeia, 'PNG', 24, 7, 144.04, 28.73);
        break;
      case 'CEDUP Campo Erê':
        const logo_cedup = await this.carregarImagem(
          'assets/img/logos-escolas/cedup.png',
        );
        doc.addImage(logo_cedup, 'PNG', 24, 7, 163.28, 30.68);
        break;
      case 'EEB São Bernardino':
        const logo_bernardino = await this.carregarImagem(
          'assets/img/logos-escolas/bernardino.png',
        );
        doc.addImage(logo_bernardino, 'PNG', 26, 7, 143.26, 31.59);
        break;
      case 'EEB Maria Madalena de Moura Ferro':
        const logo_maria_madalena = await this.carregarImagem(
          'assets/img/logos-escolas/maria-madalena.png',
        );
        doc.addImage(logo_maria_madalena, 'PNG', 24, 7, 152, 32.8);
        break;
      case 'EEB Profª Olga Nunes de Abreu':
        const logo_olga = await this.carregarImagem(
          'assets/img/logos-escolas/olga.png',
        );
        doc.addImage(logo_olga, 'PNG', 26, 7, 147.81, 36.79);
        break;
      case 'EEB Verônica Senem':
        const logo_veronica = await this.carregarImagem(
          'assets/img/logos-escolas/veronica.png',
        );
        doc.addImage(logo_veronica, 'PNG', 26, 7, 103.35, 25.22);
        break;
      case 'EEB Santa Lúcia':
        const logo_santa_lucia = await this.carregarImagem(
          'assets/img/logos-escolas/santa-lucia.png',
        );
        doc.addImage(logo_santa_lucia, 'PNG', 28, 7, 155.22, 34.71);
        break;
      case 'CEJA':
        const logo_ceja = await this.carregarImagem(
          'assets/img/logos-escolas/ceja.png',
        );
        doc.addImage(logo_ceja, 'PNG', 25, 7, 165.36, 27.43);
        break;
      default:
        const logo = await this.carregarImagem('assets/img/logo-sed.png');
        doc.addImage(logo, 'PNG', 14, 11, 20, 20);
        doc.setFontSize(10);
        doc.text('ESTADO DE SANTA CATARINA', 36, 14);
        doc.text('SECRETARIA DE ESTADO DA EDUCAÇÃO', 36, 18);
        doc.text('3º CRE - SÃO LOURENÇO DO OESTE', 36, 22);
        doc.text('ESCOLA: E.E.B. _________________', 36, 26);
        doc.text('MUNICÍPIO: _____________________', 36, 30);
        break;
    }

    doc.setFontSize(14);

    if (dados.escola == 'CEJA') {
      doc.text('PLANO DE AULA', 89, 50);
    } else if (this.isEnsinoMedio) {
      doc.text('PLANO DE AULA - ENSINO MÉDIO', 70, 50);
    } else if (this.isEnsinoFundamental) {
      doc.text('PLANO DE AULA', 89, 50);
      doc.text('NO ENSINO FUNDAMENTAL', 75, 56);
    } else if (this.isEnsinoTecnicoAgricola) {
      doc.text('PLANO DE AULA - ENSINO TÉCNICO', 70, 50);
    }

    autoTable(doc, {
      theme: 'grid',
      startY: 60,
      styles: {
        fontSize: 10,
        cellPadding: 2,
        textColor: 0, // preto
        lineColor: 0,
      },
      columnStyles: {
        0: { cellWidth: 30, halign: 'center' },
        1: { cellWidth: 25, halign: 'center' },
        2: { cellWidth: 25, halign: 'center' },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 25, halign: 'center' },
        5: { cellWidth: 'auto', halign: 'center' },
      },
      body: [
        [
          'Ano/série',
          Array.isArray(dados.serieAno)
            ? juntarComE(dados.serieAno.map((t: any) => t.split(',')[0]))
            : (dados.serieAno?.split(',')[0] ?? ''),
          dados.escola != 'CEJA' ? 'Número de Aulas' : 'Número de semanas',
          dados.quantidadeAulas,
          'Período',
          dados.data ?? '',
        ],
      ],
    });

    let body: any[] = [];
    if (dados.escola != 'CEJA') {
      body.push([
        'Componente curricular',
        (dados.disciplina?.competenciasGerais
          ? dados.disciplina.disciplina
          : dados.disciplina) ?? '',
      ]);
    }
    body.push(['Professor', dados.professor ?? '']);

    if (this.isEnsinoTecnicoAgricola && dados.competenciaGeral) {
      body.push([
        'Competência Geral',
        dados.competenciaGeral
          ?.map((t: any) => t.numero + ' - ' + t.competencia_geral)
          ?.join('\n\n') ?? '',
      ]);
    }

    if (dados.escola != 'CEJA') {
      body.push([
        'Competências       específicas da área',
        dados.competencia
          ?.map((t: any) => t.Numero + ' - ' + t.Competencia)
          ?.join('\n\n') ?? '',
      ]);
    }

    if (dados.escola == 'CEJA') {
      body.push(['Tema Gerador', dados.temaGerador ?? '']);
      body.push(['Questão Motriz', dados.questaoMotriz ?? '']);
    }

    if (
      !this.serieAno.value?.includes('Ensino Técnico') &&
      (this.disciplina.value?.includes('Língua Portuguesa') ||
        this.disciplina.value?.includes('Matemática')) &&
      dados.escola != 'CEJA'
    ) {
      body.push([
        'Competências       da Recomposição da Aprendizagem',
        dados.competencia
          ?.map((t: any) => t.Numero + ' - ' + t.Competencia)
          ?.join('\n\n') ?? '',
      ]);
    }

    if (this.isEnsinoFundamental && this.disciplina.value?.includes('Artes')) {
      body.push([
        'Habilidade',
        'Artes Visuais\n\n' +
          dados.habilidadeArtesVisuais
            ?.map((t: any) => t.Codigo + ' - ' + t.Habilidade)
            ?.join('\n\n') +
          '\n\nDança\n\n' +
          dados.habilidadeDanca
            ?.map((t: any) => t.Codigo + ' - ' + t.Habilidade)
            ?.join('\n\n') +
          '\n\nMúsica\n\n' +
          dados.habilidadeMusica
            ?.map((t: any) => t.Codigo + ' - ' + t.Habilidade)
            ?.join('\n\n') +
          '\n\nTeatro\n\n' +
          dados.habilidadeTeatro
            ?.map((t: any) => t.Codigo + ' - ' + t.Habilidade)
            ?.join('\n\n'),
      ]);
    } else {
      body.push([
        this.isEnsinoMedio && dados?.disciplina?.includes('Língua Portuguesa')
          ? 'Habilidade da Área de Linguagens'
          : 'Habilidade',
        dados.habilidade
          ?.map(
            (t: any) =>
              (!t.Codigo?.includes('-')
                ? t.Codigo
                  ? t.Codigo + ' - '
                  : ''
                : '') + t.Habilidade,
          )
          ?.join('\n\n') ?? '',
      ]);
    }

    if (this.serieAno.value?.includes('Ensino Técnico Agricola')) {
      body.push(['Outras habilidades', dados.outrasHabilidades ?? '']);
    }

    if (
      this.serieAno.value?.includes('Ensino Médio') &&
      this.disciplina.value?.includes('Língua Portuguesa')
    ) {
      const porCampo = new Map<string, string[]>();

      for (const t of dados.habilidadeLinguaPortuguesa ?? []) {
        if (!porCampo.has(t.CampoDeAtuacao)) {
          porCampo.set(t.CampoDeAtuacao, []);
        }
        porCampo.get(t.CampoDeAtuacao)!.push(`${t.Codigo} - ${t.Habilidade}`);
      }

      const texto = Array.from(porCampo.entries())
        .map(
          ([campo, habilidades]) => `${campo}\n\n${habilidades.join('\n\n')}`,
        )
        .join('\n\n\n');

      body.push(['Habilidades de Língua Portuguesa', texto ?? '']);
    }
    if (
      !this.serieAno.value?.includes('Ensino Técnico') &&
      (this.disciplina.value?.includes('Língua Portuguesa') ||
        this.disciplina.value?.includes('Matemática')) &&
      dados.escola != 'CEJA'
    ) {
      body.push([
        'Habilidades de Recomposição da Aprendizagem',
        dados.recomposicaoAprendizagem
          ?.map(
            (t: any) =>
              (!t.Codigo.includes('-') ? t.Codigo : '') + ' - ' + t.Habilidade,
          )
          ?.join('\n\n') ?? '',
      ]);
    }
    if (
      dados.habilidadeCurriculoDigital &&
      dados.habilidadeCurriculoDigital.length > 0
    ) {
      body.push([
        'Habilidade do Currículo Digital',
        dados.habilidadeCurriculoDigital
          ?.map((t: any) => t.Codigo + ' - ' + t.Habilidade)
          ?.join('\n\n') ?? '',
      ]);
    }

    if (dados.escola == 'CEJA') {
      const areas =
        (dados.areaLinguagens
          ? 'Linguagens e suas Tecnologias:\n' + dados.areaLinguagens + '\n\n'
          : '') +
        (dados.areaMatematica
          ? 'Matemática e suas Tecnologias:\n' + dados.areaMatematica + '\n\n'
          : '') +
        (dados.areaCienciasNatureza
          ? 'Ciências da Natureza e suas Tecnologias:\n' +
            dados.areaCienciasNatureza +
            '\n\n'
          : '') +
        (dados.areaCienciasHumanas
          ? 'Ciências Humanas e Socias Aplicadas:\n' +
            dados.areaCienciasHumanas +
            '\n\n'
          : '');
      body.push(['Áreas do Conhecimento Contempladas', areas.trimEnd()]);
    } else {
      body.push(['Objetos de conhecimento', dados.objetoConhecimento ?? '']);
    }

    if (
      !this.serieAno.value?.includes('Ensino Técnico') &&
      (this.disciplina.value?.includes('Língua Portuguesa') ||
        this.disciplina.value?.includes('Matemática')) &&
      this.escola.value != 'CEJA'
    ) {
      body.push([
        'Objetos de conhecimento da recomposição',
        dados.objetoConhecimentoRecomposicao ?? '',
      ]);
    }
    body.push([
      'Caminho Metodológico',
      this.formatarCaminho(dados.caminhoMetodologico) ?? '',
    ]);

    if (dados.outrosRecursos?.length > 0) {
      dados.recurso.push(dados.outrosRecursos);
    }

    if (dados.escola != 'CEJA') {
      body.push([
        'Recursos Pedagógicos',
        juntarComE(dados.recurso?.map((t: any) => t)) ?? '',
      ]);

      body.push([
        'Critérios de Avaliação',
        dados.criteriosAvaliacao?.map((t: any) => t.criterio)?.join('\n\n') ??
          '',
      ]);
    }

    if (this.serieAno.value?.includes('Ensino Técnico Agrícola')) {
      body.push(['Outros critérios', dados.outrosCriterios ?? '']);
    }

    if (
      dados.criteriosAvaliacaoCurriculoDigital &&
      dados.criteriosAvaliacaoCurriculoDigital.length > 0
    ) {
      body.push([
        'Critérios de Avaliação do Currículo Digital',
        dados.criteriosAvaliacaoCurriculoDigital
          ?.map((t: any) => t.criterio)
          ?.join('\n\n') ?? '',
      ]);
    }
    body.push([
      this.escola.value != 'CEJA'
        ? 'Avaliação e Monitoramento'
        : 'Instrumentos de Avaliação',
      juntarComE(dados.instrumento?.map((t: any) => t)) ?? '',
    ]);
    if (!dados.naoPossuiAdaptacaoCurricular) {
      body.push([
        'Adaptação curricular para estudante incluso',
        dados.adaptacaoCurricular ?? '',
      ]);
    } else {
      body.push([
        'Adaptação curricular para estudante incluso',
        'Esta turma não tem estudante incluso',
      ]);
    }
    body.push(['Referências', dados.referencia?.join('\n\n') ?? '']);

    autoTable(doc, {
      theme: 'grid',
      startY: (doc as any).lastAutoTable.finalY,
      styles: {
        fontSize: 10,
        cellPadding: 2,
        textColor: 0, // preto
        lineColor: 0,
      },
      columnStyles: {
        0: { cellWidth: 50, valign: 'middle', halign: 'left' },
        1: { cellWidth: 'auto' },
      },
      body: body,
    });

    //doc.save('plano_de_aula.pdf');
    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  }

  private async carregarImagem(url: string): Promise<string> {
    const resposta = await fetch(url);
    const blob = await resposta.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  }

  private anoInicialHabilidade(codigo: string): number {
    const cod = codigo.slice(2, 4);
    return cod[0] === '0' ? Number(cod) : Number(cod[0]);
  }

  private formatarCaminho(aulas: string[]): string {
    return aulas
      .map(
        (conteudo, i) =>
          `${this.escola.value == 'CEJA' ? 'Semana' : 'Aula'} ${i + 1}:\n${conteudo.trim()}`,
      )
      .join('\n');
  }

  reload() {
    window.location.reload();
  }
}

function juntarComE(array: string[]): string {
  if (array == undefined) return '';
  if (array.length === 0) return '';
  if (array.length === 1) return array[0];
  if (array.length === 2) return `${array[0]} e ${array[1]}`;

  return `${array.slice(0, -1).join(', ')} e ${array.at(-1)}`;
}
