using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using MinhasFinancas.Application.DTOs;
using MinhasFinancas.Application.Services;
using MinhasFinancas.Domain.Entities;
using MinhasFinancas.Domain.ValueObjects;
using Moq;

namespace MinhasFinancas.Tests.Integration;

// ─────────────────────────────────────────────────────────────────────────────
// Usa PessoasController como âncora de assembly — evita depender de Program
// ─────────────────────────────────────────────────────────────────────────────

public class MinhasFinancasWebFactory : WebApplicationFactory<MinhasFinancas.API.Controllers.PessoasController>
{
    public Mock<IPessoaService> PessoaServiceMock { get; } = new();
    public Mock<ICategoriaService> CategoriaServiceMock { get; } = new();
    public Mock<ITransacaoService> TransacaoServiceMock { get; } = new();
    public Mock<ITotalService> TotalServiceMock { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureTestServices(services =>
        {
            RemoveService<IPessoaService>(services);
            RemoveService<ICategoriaService>(services);
            RemoveService<ITransacaoService>(services);
            RemoveService<ITotalService>(services);

            services.AddSingleton(PessoaServiceMock.Object);
            services.AddSingleton(CategoriaServiceMock.Object);
            services.AddSingleton(TransacaoServiceMock.Object);
            services.AddSingleton(TotalServiceMock.Object);
        });

        builder.UseEnvironment("Test");
    }

    private static void RemoveService<T>(IServiceCollection services)
    {
        var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(T));
        if (descriptor != null) services.Remove(descriptor);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Pessoas — integração
// ─────────────────────────────────────────────────────────────────────────────

public class PessoasIntegrationTests : IClassFixture<MinhasFinancasWebFactory>
{
    private readonly HttpClient _client;
    private readonly MinhasFinancasWebFactory _factory;
    private const string BaseUrl = "/api/v1/pessoas";

    public PessoasIntegrationTests(MinhasFinancasWebFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GET_Pessoas_DeveRetornar200()
    {
        _factory.PessoaServiceMock
            .Setup(s => s.GetAllAsync(It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<PessoaDto>());

        var response = await _client.GetAsync(BaseUrl);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GET_PessoasPorId_QuandoExiste_DeveRetornar200()
    {
        var id = Guid.NewGuid();
        _factory.PessoaServiceMock
            .Setup(s => s.GetByIdAsync(id))
            .ReturnsAsync(new PessoaDto { Id = id, Nome = "João", DataNascimento = new DateTime(1990, 1, 1), Idade = 35 });

        var response = await _client.GetAsync($"{BaseUrl}/{id}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<PessoaDto>();
        Assert.Equal(id, body!.Id);
    }

    [Fact]
    public async Task GET_PessoasPorId_QuandoNaoExiste_DeveRetornar404()
    {
        var id = Guid.NewGuid();
        _factory.PessoaServiceMock
            .Setup(s => s.GetByIdAsync(id))
            .ReturnsAsync((PessoaDto?)null);

        var response = await _client.GetAsync($"{BaseUrl}/{id}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task POST_Pessoas_ComDadosValidos_DeveRetornar201()
    {
        var dto = new CreatePessoaDto { Nome = "Maria", DataNascimento = new DateTime(1985, 6, 10) };
        var created = new PessoaDto { Id = Guid.NewGuid(), Nome = "Maria", DataNascimento = dto.DataNascimento, Idade = 39 };

        _factory.PessoaServiceMock
            .Setup(s => s.CreateAsync(It.IsAny<CreatePessoaDto>()))
            .ReturnsAsync(created);

        var response = await _client.PostAsJsonAsync(BaseUrl, dto);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(response.Headers.Location);
    }

    [Fact]
    public async Task POST_Pessoas_ComNomeVazio_DeveRetornar400()
    {
        var dto = new CreatePessoaDto { Nome = "", DataNascimento = new DateTime(1990, 1, 1) };

        var response = await _client.PostAsJsonAsync(BaseUrl, dto);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task PUT_Pessoas_QuandoExiste_DeveRetornar204()
    {
        var id = Guid.NewGuid();
        var dto = new UpdatePessoaDto { Nome = "Nome Atualizado", DataNascimento = new DateTime(1990, 1, 1) };

        _factory.PessoaServiceMock
            .Setup(s => s.UpdateAsync(id, It.IsAny<UpdatePessoaDto>()))
            .Returns(Task.CompletedTask);

        var response = await _client.PutAsJsonAsync($"{BaseUrl}/{id}", dto);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task PUT_Pessoas_QuandoNaoExiste_DeveRetornar404()
    {
        var id = Guid.NewGuid();
        _factory.PessoaServiceMock
            .Setup(s => s.UpdateAsync(id, It.IsAny<UpdatePessoaDto>()))
            .ThrowsAsync(new KeyNotFoundException());

        var response = await _client.PutAsJsonAsync($"{BaseUrl}/{id}",
            new UpdatePessoaDto { Nome = "X", DataNascimento = DateTime.Today });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DELETE_Pessoas_QuandoExiste_DeveRetornar204()
    {
        var id = Guid.NewGuid();
        _factory.PessoaServiceMock.Setup(s => s.DeleteAsync(id)).Returns(Task.CompletedTask);

        var response = await _client.DeleteAsync($"{BaseUrl}/{id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task DELETE_Pessoas_QuandoNaoExiste_DeveRetornar404()
    {
        var id = Guid.NewGuid();
        _factory.PessoaServiceMock.Setup(s => s.DeleteAsync(id)).ThrowsAsync(new KeyNotFoundException());

        var response = await _client.DeleteAsync($"{BaseUrl}/{id}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Categorias — integração
// ─────────────────────────────────────────────────────────────────────────────

public class CategoriasIntegrationTests : IClassFixture<MinhasFinancasWebFactory>
{
    private readonly HttpClient _client;
    private readonly MinhasFinancasWebFactory _factory;
    private const string BaseUrl = "/api/v1/categorias";

    public CategoriasIntegrationTests(MinhasFinancasWebFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GET_Categorias_DeveRetornar200()
    {
        _factory.CategoriaServiceMock
            .Setup(s => s.GetAllAsync(It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<CategoriaDto>());

        var response = await _client.GetAsync(BaseUrl);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task POST_Categorias_ComDadosValidos_DeveRetornar201()
    {
        var dto = new CreateCategoriaDto { Descricao = "Saúde", Finalidade = Categoria.EFinalidade.Despesa };
        var created = new CategoriaDto { Id = Guid.NewGuid(), Descricao = "Saúde", Finalidade = Categoria.EFinalidade.Despesa };

        _factory.CategoriaServiceMock
            .Setup(s => s.CreateAsync(It.IsAny<CreateCategoriaDto>()))
            .ReturnsAsync(created);

        var response = await _client.PostAsJsonAsync(BaseUrl, dto);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task POST_Categorias_ComDescricaoVazia_DeveRetornar400()
    {
        var dto = new CreateCategoriaDto { Descricao = "", Finalidade = Categoria.EFinalidade.Despesa };

        var response = await _client.PostAsJsonAsync(BaseUrl, dto);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Transações — integração
// ─────────────────────────────────────────────────────────────────────────────

public class TransacoesIntegrationTests : IClassFixture<MinhasFinancasWebFactory>
{
    private readonly HttpClient _client;
    private readonly MinhasFinancasWebFactory _factory;
    private const string BaseUrl = "/api/v1/transacoes";

    public TransacoesIntegrationTests(MinhasFinancasWebFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GET_Transacoes_DeveRetornar200()
    {
        _factory.TransacaoServiceMock
            .Setup(s => s.GetAllAsync(It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<TransacaoDto>());

        var response = await _client.GetAsync(BaseUrl);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task POST_Transacoes_ComDadosValidos_DeveRetornar201()
    {
        var dto = BuildCreateDto();
        var created = BuildTransacaoDto();

        _factory.TransacaoServiceMock
            .Setup(s => s.CreateAsync(It.IsAny<CreateTransacaoDto>()))
            .ReturnsAsync(created);

        var response = await _client.PostAsJsonAsync(BaseUrl, dto);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task POST_Transacoes_ComValorZero_DeveRetornar400()
    {
        var dto = BuildCreateDto();
        dto.Valor = 0;

        var response = await _client.PostAsJsonAsync(BaseUrl, dto);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task POST_Transacoes_QuandoArgumentoInvalido_DeveRetornar400()
    {
        var dto = BuildCreateDto();

        _factory.TransacaoServiceMock
            .Setup(s => s.CreateAsync(It.IsAny<CreateTransacaoDto>()))
            .ThrowsAsync(new ArgumentException("Pessoa não encontrada."));

        var response = await _client.PostAsJsonAsync(BaseUrl, dto);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private static CreateTransacaoDto BuildCreateDto() => new()
    {
        Descricao = "Aluguel",
        Valor = 1500m,
        Tipo = Transacao.ETipo.Despesa,
        CategoriaId = Guid.NewGuid(),
        PessoaId = Guid.NewGuid(),
        Data = DateTime.Today
    };

    private static TransacaoDto BuildTransacaoDto() => new()
    {
        Id = Guid.NewGuid(),
        Descricao = "Aluguel",
        Valor = 1500m,
        Tipo = Transacao.ETipo.Despesa,
        CategoriaId = Guid.NewGuid(),
        CategoriaDescricao = "Moradia",
        PessoaId = Guid.NewGuid(),
        PessoaNome = "João",
        Data = DateTime.Today
    };
}