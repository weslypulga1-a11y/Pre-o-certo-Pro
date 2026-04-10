import { useState, useEffect, useMemo } from "react";
import { Plus, Search, Trash2, Edit2, Calculator, Package, DollarSign, TrendingUp, ChevronRight, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Product, CostItem, LaborItem, PaymentFee } from "./types";
import { calculatePricing, formatCurrency, formatPercent } from "./lib/pricing";

const STORAGE_KEY = "preco-certo-pro-products";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Load products from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setProducts(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse products", e);
      }
    }
  }, []);

  // Save products to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const stats = useMemo(() => {
    if (products.length === 0) return { totalValue: 0, avgMargin: 0, totalProfit: 0 };
    
    const summaries = products.map(p => calculatePricing(p));
    const totalValue = products.reduce((acc, p) => acc + p.sellingPrice, 0);
    const totalProfit = summaries.reduce((acc, s) => acc + s.actualProfit, 0);
    const avgMargin = summaries.reduce((acc, s) => acc + s.actualProfitMargin, 0) / products.length;
    
    return { totalValue, avgMargin, totalProfit };
  }, [products]);

  const handleCreateNew = () => {
    const newProduct: Product = {
      id: crypto.randomUUID(),
      name: "",
      category: "Geral",
      costItems: [],
      laborItems: [],
      overheadPercentage: 10,
      desiredProfitMargin: 30,
      sellingPrice: 0,
      marketplaceFeePercentage: 0,
      shippingCost: 0,
      paymentFees: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setCurrentProduct(newProduct);
    setIsEditing(true);
  };

  const handleEdit = (product: Product) => {
    setCurrentProduct({ ...product });
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este produto?")) {
      setProducts(products.filter(p => p.id !== id));
      toast.success("Produto excluído com sucesso");
    }
  };

  const handleSave = (product: Product) => {
    const index = products.findIndex(p => p.id === product.id);
    if (index >= 0) {
      const newProducts = [...products];
      newProducts[index] = { ...product, updatedAt: Date.now() };
      setProducts(newProducts);
      toast.success("Produto atualizado com sucesso");
    } else {
      setProducts([...products, { ...product, createdAt: Date.now(), updatedAt: Date.now() }]);
      toast.success("Produto criado com sucesso");
    }
    setIsEditing(false);
    setCurrentProduct(null);
  };

  return (
    <div className="min-h-screen bg-neutral-50 font-sans text-neutral-900 pb-20">
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-orange-600 p-2 rounded-lg text-white">
              <Calculator size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900">Preço Certo Pro</h1>
          </div>
          <Button onClick={handleCreateNew} className="bg-orange-600 hover:bg-orange-700 text-white gap-2">
            <Plus size={18} />
            Novo Produto
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isEditing ? (
          <div className="space-y-8">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none shadow-sm bg-white">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-1">
                    <Package size={14} /> Total em Vendas
                  </CardDescription>
                  <CardTitle className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="border-none shadow-sm bg-white">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-1">
                    <TrendingUp size={14} /> Margem Média
                  </CardDescription>
                  <CardTitle className="text-2xl font-bold text-green-600">{formatPercent(stats.avgMargin)}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="border-none shadow-sm bg-white">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-1">
                    <DollarSign size={14} /> Lucro Total Estimado
                  </CardDescription>
                  <CardTitle className="text-2xl font-bold text-orange-600">{formatCurrency(stats.totalProfit)}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <Input 
                  placeholder="Buscar produtos ou categorias..." 
                  className="pl-10 bg-neutral-50 border-neutral-200"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="text-sm text-neutral-500 font-medium">
                {filteredProducts.length} produtos encontrados
              </div>
            </div>

            {/* Product List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => {
                  const summary = calculatePricing(product);
                  return (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                    >
                      <Card className="group hover:shadow-md transition-all border-none bg-white overflow-hidden">
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <Badge variant="secondary" className="bg-neutral-100 text-neutral-600 hover:bg-neutral-200">
                              {product.category}
                            </Badge>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-orange-600" onClick={() => handleEdit(product)}>
                                <Edit2 size={14} />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-red-600" onClick={() => handleDelete(product.id)}>
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </div>
                          <CardTitle className="text-lg font-bold mt-2">{product.name || "Sem nome"}</CardTitle>
                        </CardHeader>
                        <CardContent className="pb-4">
                          <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-neutral-500">Preço de Venda</span>
                              <span className="font-bold text-neutral-900">{formatCurrency(product.sellingPrice)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-neutral-500">Margem de Lucro</span>
                              <span className={`font-bold ${summary.actualProfitMargin >= 20 ? 'text-green-600' : 'text-orange-600'}`}>
                                {formatPercent(summary.actualProfitMargin)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-neutral-500">Lucro Líquido</span>
                              <span className="font-bold text-neutral-900">{formatCurrency(summary.actualProfit)}</span>
                            </div>
                          </div>
                        </CardContent>
                        <Separator className="bg-neutral-100" />
                        <CardFooter className="py-3 bg-neutral-50/50 flex justify-between items-center">
                          <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">
                            Atualizado {new Date(product.updatedAt).toLocaleDateString()}
                          </span>
                          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-orange-600 hover:text-orange-700 hover:bg-orange-50" onClick={() => handleEdit(product)}>
                            Ver Detalhes <ChevronRight size={12} />
                          </Button>
                        </CardFooter>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredProducts.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <div className="bg-neutral-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-400">
                    <Package size={32} />
                  </div>
                  <h3 className="text-lg font-medium text-neutral-900">Nenhum produto encontrado</h3>
                  <p className="text-neutral-500 mt-1">Comece criando seu primeiro produto para calcular o preço ideal.</p>
                  <Button onClick={handleCreateNew} className="mt-6 bg-orange-600 hover:bg-orange-700 text-white">
                    Criar Novo Produto
                  </Button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <ProductEditor 
            product={currentProduct!} 
            onSave={handleSave} 
            onCancel={() => {
              setIsEditing(false);
              setCurrentProduct(null);
            }} 
          />
        )}
      </main>
      <Toaster position="top-center" />
    </div>
  );
}

function ProductEditor({ product: initialProduct, onSave, onCancel }: { 
  product: Product; 
  onSave: (p: Product) => void; 
  onCancel: () => void; 
}) {
  const [product, setProduct] = useState<Product>(initialProduct);
  const summary = useMemo(() => calculatePricing(product), [product]);

  const addCostItem = () => {
    const newItem: CostItem = { id: crypto.randomUUID(), name: "", quantity: 1, unitPrice: 0 };
    setProduct({ ...product, costItems: [...product.costItems, newItem] });
  };

  const updateCostItem = (id: string, updates: Partial<CostItem>) => {
    setProduct({
      ...product,
      costItems: product.costItems.map(item => item.id === id ? { ...item, ...updates } : item)
    });
  };

  const removeCostItem = (id: string) => {
    setProduct({ ...product, costItems: product.costItems.filter(item => item.id !== id) });
  };

  const addLaborItem = () => {
    const newItem: LaborItem = { id: crypto.randomUUID(), name: "", hours: 1, hourlyRate: 0 };
    setProduct({ ...product, laborItems: [...product.laborItems, newItem] });
  };

  const updateLaborItem = (id: string, updates: Partial<LaborItem>) => {
    setProduct({
      ...product,
      laborItems: product.laborItems.map(item => item.id === id ? { ...item, ...updates } : item)
    });
  };

  const removeLaborItem = (id: string) => {
    setProduct({ ...product, laborItems: product.laborItems.filter(item => item.id !== id) });
  };

  const addPaymentFee = () => {
    const newItem: PaymentFee = { id: crypto.randomUUID(), name: "Taxa Cartão", percentage: 0, fixed: 0 };
    setProduct({ ...product, paymentFees: [...product.paymentFees, newItem] });
  };

  const updatePaymentFee = (id: string, updates: Partial<PaymentFee>) => {
    setProduct({
      ...product,
      paymentFees: product.paymentFees.map(item => item.id === id ? { ...item, ...updates } : item)
    });
  };

  const removePaymentFee = (id: string) => {
    setProduct({ ...product, paymentFees: product.paymentFees.filter(item => item.id !== id) });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 space-y-6">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Produto</Label>
                <Input 
                  id="name" 
                  value={product.name} 
                  onChange={(e) => setProduct({ ...product, name: e.target.value })}
                  placeholder="Ex: Camiseta Algodão"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Categoria</Label>
                <Input 
                  id="category" 
                  value={product.category} 
                  onChange={(e) => setProduct({ ...product, category: e.target.value })}
                  placeholder="Ex: Vestuário"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="materials" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-neutral-100 p-1">
            <TabsTrigger value="materials">Materiais</TabsTrigger>
            <TabsTrigger value="labor">Mão de Obra</TabsTrigger>
            <TabsTrigger value="overhead">Custos Fixos & Margem</TabsTrigger>
          </TabsList>
          
          <TabsContent value="materials" className="mt-4">
            <Card className="border-none shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Materiais e Insumos</CardTitle>
                  <CardDescription>Adicione todos os itens usados na produção.</CardDescription>
                </div>
                <Button onClick={addCostItem} variant="outline" size="sm" className="gap-2">
                  <Plus size={14} /> Adicionar Item
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="w-24">Qtd</TableHead>
                      <TableHead className="w-32">Preço Un.</TableHead>
                      <TableHead className="w-32 text-right">Total</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {product.costItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Input 
                            value={item.name} 
                            onChange={(e) => updateCostItem(item.id, { name: e.target.value })}
                            placeholder="Nome do material"
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input 
                            type="number" 
                            value={item.quantity} 
                            onChange={(e) => updateCostItem(item.id, { quantity: Number(e.target.value) })}
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input 
                            type="number" 
                            value={item.unitPrice} 
                            onChange={(e) => updateCostItem(item.id, { unitPrice: Number(e.target.value) })}
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(item.quantity * item.unitPrice)}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-red-600" onClick={() => removeCostItem(item.id)}>
                            <Trash2 size={14} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {product.costItems.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-neutral-400 italic">
                          Nenhum material adicionado.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="labor" className="mt-4">
            <Card className="border-none shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Mão de Obra</CardTitle>
                  <CardDescription>Tempo gasto e valor da hora trabalhada.</CardDescription>
                </div>
                <Button onClick={addLaborItem} variant="outline" size="sm" className="gap-2">
                  <Plus size={14} /> Adicionar Etapa
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Etapa/Pessoa</TableHead>
                      <TableHead className="w-24">Horas</TableHead>
                      <TableHead className="w-32">Valor/Hora</TableHead>
                      <TableHead className="w-32 text-right">Total</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {product.laborItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Input 
                            value={item.name} 
                            onChange={(e) => updateLaborItem(item.id, { name: e.target.value })}
                            placeholder="Ex: Costura, Acabamento"
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input 
                            type="number" 
                            value={item.hours} 
                            onChange={(e) => updateLaborItem(item.id, { hours: Number(e.target.value) })}
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input 
                            type="number" 
                            value={item.hourlyRate} 
                            onChange={(e) => updateLaborItem(item.id, { hourlyRate: Number(e.target.value) })}
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(item.hours * item.hourlyRate)}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-red-600" onClick={() => removeLaborItem(item.id)}>
                            <Trash2 size={14} />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {product.laborItems.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-neutral-400 italic">
                          Nenhuma etapa de mão de obra adicionada.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="overhead" className="mt-4">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle>Custos Indiretos e Margem Desejada</CardTitle>
                <CardDescription>Defina os custos fixos e quanto você quer ganhar.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label htmlFor="overhead">Custos Fixos (%)</Label>
                      <span className="text-xs text-neutral-400 font-medium">Sugerido: 10-20%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input 
                        id="overhead" 
                        type="number" 
                        value={product.overheadPercentage} 
                        onChange={(e) => setProduct({ ...product, overheadPercentage: Number(e.target.value) })}
                      />
                      <span className="text-neutral-500">%</span>
                    </div>
                    <p className="text-[10px] text-neutral-400">Percentual sobre os custos diretos para cobrir aluguel, luz, etc.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label htmlFor="margin">Margem de Lucro Desejada (%)</Label>
                      <span className="text-xs text-neutral-400 font-medium">Sugerido: 30-50%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input 
                        id="margin" 
                        type="number" 
                        value={product.desiredProfitMargin} 
                        onChange={(e) => setProduct({ ...product, desiredProfitMargin: Number(e.target.value) })}
                      />
                      <span className="text-neutral-500">%</span>
                    </div>
                    <p className="text-[10px] text-neutral-400">Quanto você deseja lucrar sobre o preço de venda.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Taxas e Pagamentos</CardTitle>
              <CardDescription>Custos de venda, marketplace e meios de pagamento.</CardDescription>
            </div>
            <Button onClick={addPaymentFee} variant="outline" size="sm" className="gap-2">
              <Plus size={14} /> Adicionar Taxa
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="marketplace">Comissão Marketplace (%)</Label>
                <div className="flex items-center gap-2">
                  <Input 
                    id="marketplace" 
                    type="number" 
                    value={product.marketplaceFeePercentage} 
                    onChange={(e) => setProduct({ ...product, marketplaceFeePercentage: Number(e.target.value) })}
                  />
                  <span className="text-neutral-500">%</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="shipping">Frete / Embalagem (Fixo)</Label>
                <div className="flex items-center gap-2">
                  <span className="text-neutral-500">R$</span>
                  <Input 
                    id="shipping" 
                    type="number" 
                    value={product.shippingCost} 
                    onChange={(e) => setProduct({ ...product, shippingCost: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>

            <Separator className="bg-neutral-100" />

            <div className="space-y-4">
              <Label>Taxas de Meios de Pagamento (Cartões, etc.)</Label>
              <div className="space-y-3">
                {product.paymentFees.map((fee) => (
                  <div key={fee.id} className="flex items-center gap-3 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                    <Input 
                      value={fee.name} 
                      onChange={(e) => updatePaymentFee(fee.id, { name: e.target.value })}
                      placeholder="Ex: Cartão de Crédito 1x"
                      className="flex-1 h-9"
                    />
                    <div className="flex items-center gap-1 w-24">
                      <Input 
                        type="number" 
                        value={fee.percentage} 
                        onChange={(e) => updatePaymentFee(fee.id, { percentage: Number(e.target.value) })}
                        className="h-9"
                      />
                      <span className="text-xs text-neutral-400">%</span>
                    </div>
                    <div className="flex items-center gap-1 w-28">
                      <span className="text-xs text-neutral-400">R$</span>
                      <Input 
                        type="number" 
                        value={fee.fixed} 
                        onChange={(e) => updatePaymentFee(fee.id, { fixed: Number(e.target.value) })}
                        className="h-9"
                      />
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-red-600" onClick={() => removePaymentFee(fee.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
                {product.paymentFees.length === 0 && (
                  <p className="text-sm text-neutral-400 text-center py-2">Nenhuma taxa de pagamento adicionada.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 sticky top-24">
        <Card className="border-none shadow-lg bg-orange-600 text-white overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-white/80 text-sm font-medium uppercase tracking-wider">Preço de Venda Final</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-medium opacity-80">R$</span>
                <Input 
                  type="number" 
                  value={product.sellingPrice} 
                  onChange={(e) => setProduct({ ...product, sellingPrice: Number(e.target.value) })}
                  className="text-4xl font-bold bg-transparent border-none p-0 focus-visible:ring-0 h-auto w-full"
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-orange-100 flex items-center gap-1">
                  <Info size={12} /> Sugerido: {formatCurrency(summary.suggestedPrice)}
                </p>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 text-[10px] bg-white/10 hover:bg-white/20 text-white border-none"
                  onClick={() => setProduct({ ...product, sellingPrice: Number(summary.suggestedPrice.toFixed(2)) })}
                >
                  Usar Sugerido
                </Button>
              </div>
            </div>

            <Separator className="bg-white/20" />

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="opacity-80">Custo Total</span>
                <span className="font-bold">{formatCurrency(summary.totalCost)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="opacity-80">Taxas e Frete</span>
                <span className="font-bold">{formatCurrency(summary.totalFees)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="opacity-80">Receita Líquida</span>
                <span className="font-bold">{formatCurrency(summary.netRevenue)}</span>
              </div>
              <div className="pt-2 flex justify-between items-end border-t border-white/20">
                <div>
                  <p className="text-xs opacity-80 uppercase font-bold tracking-tighter">Lucro Líquido</p>
                  <p className="text-2xl font-bold">{formatCurrency(summary.actualProfit)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-80 uppercase font-bold tracking-tighter">Margem Real</p>
                  <p className={`text-2xl font-bold ${summary.actualProfitMargin >= product.desiredProfitMargin ? 'text-white' : 'text-orange-200'}`}>
                    {formatPercent(summary.actualProfitMargin)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-orange-700/50 p-4 flex gap-3">
            <Button className="flex-1 bg-white text-orange-600 hover:bg-neutral-100" onClick={() => onSave(product)}>
              Salvar Produto
            </Button>
            <Button variant="ghost" className="text-white hover:bg-white/10" onClick={onCancel}>
              Cancelar
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm">Resumo de Custos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Materiais</span>
                <span>{formatCurrency(summary.totalMaterials)}</span>
              </div>
              <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-500 h-full" 
                  style={{ width: `${(summary.totalMaterials / summary.totalCost) * 100}%` }}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Mão de Obra</span>
                <span>{formatCurrency(summary.totalLabor)}</span>
              </div>
              <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-green-500 h-full" 
                  style={{ width: `${(summary.totalLabor / summary.totalCost) * 100}%` }}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Custos Fixos</span>
                <span>{formatCurrency(summary.overheadValue)}</span>
              </div>
              <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-purple-500 h-full" 
                  style={{ width: `${(summary.overheadValue / summary.totalCost) * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

