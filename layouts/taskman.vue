<template>
  <div class="h-screen h-[100dvh] max-h-screen bg-background text-foreground font-sans flex overflow-hidden selection:bg-primary/30 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
    <!-- Sidebar / Nav Lado izquierdo (Oculto en móvil, visible en md/lg) -->
    <aside
      class="hidden md:flex border-r border-border/40 bg-card/50 backdrop-blur-xl flex-col h-full max-h-screen shrink-0 transition-all duration-300 select-none overflow-x-hidden"
      :class="isSidebarOpen ? 'w-64' : 'w-20'"
    >
      <!-- Header fijo: Logo y Toggle -->
      <div
        class="shrink-0 border-b border-border/20 transition-all duration-300"
        :class="isSidebarOpen ? 'p-4 lg:p-5 flex items-center justify-between gap-2' : 'p-3 flex flex-col items-center gap-2'"
      >
        <!-- Logo -->
        <NuxtLink
          to="/taskman"
          class="flex items-center gap-3 group min-w-0"
          :class="!isSidebarOpen ? 'justify-center w-full' : 'flex-1'"
          :title="!isSidebarOpen ? 'TaskMan' : ''"
        >
          <div class="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-tr from-primary to-orange-400 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1-1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          </div>
          <span v-if="isSidebarOpen" class="font-serif text-xl font-bold tracking-tight whitespace-nowrap transition-opacity truncate">TaskMan</span>
        </NuxtLink>

        <!-- Acciones (única instancia de NotificationBell para evitar desmontajes al colapsar) -->
        <div :class="isSidebarOpen ? 'flex items-center gap-1 shrink-0' : 'flex flex-col items-center gap-1.5 w-full pt-0.5'">
          <NotificationBell :popoverClass="isSidebarOpen ? 'fixed top-14 left-[16.5rem] z-[100] shadow-2xl' : 'fixed top-14 left-[5.5rem] z-[100] shadow-2xl'" />
          <button
            @click="isSidebarOpen = !isSidebarOpen"
            class="text-muted-foreground hover:text-primary transition-colors p-1.5 rounded-lg hover:bg-secondary cursor-pointer"
            :title="isSidebarOpen ? 'Colapsar menú' : 'Expandir menú'"
          >
            <svg v-if="isSidebarOpen" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
      </div>

      <!-- Navegación Scrollable (Tanto links principales como administración) -->
      <div class="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-2.5 lg:px-3 py-3 space-y-4 min-h-0">
        <!-- Buscador global Ctrl+K (Premium / Admin) -->
        <button
          v-if="isPremium"
          type="button"
          @click="showPalette = true"
          class="w-full flex items-center gap-2.5 p-2.5 rounded-xl border border-border/50 bg-background/60 text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all text-xs cursor-pointer"
          :class="!isSidebarOpen ? 'justify-center px-0' : 'justify-between'"
          :title="!isSidebarOpen ? 'Buscar (Ctrl+K)' : ''"
        >
          <span class="flex items-center gap-2.5 min-w-0">
            <Search class="w-4 h-4 shrink-0" />
            <span v-if="isSidebarOpen" class="truncate">Buscar...</span>
          </span>
          <kbd v-if="isSidebarOpen" class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary border border-border/40 shrink-0">⌘K</kbd>
        </button>

        <!-- Navegación Desktop Principal -->
        <nav class="flex flex-col gap-1">
          <NuxtLink v-for="item in nav" :key="item.path" :to="item.path"
            class="flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm"
            :class="!isSidebarOpen ? 'justify-center px-0' : ''"
            :title="!isSidebarOpen ? item.name : ''"
            active-class="bg-primary/15 text-primary font-medium"
          >
            <component :is="item.icon" class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="whitespace-nowrap truncate">{{ item.name }}</span>
          </NuxtLink>
        </nav>

        <!-- Navegación Admin -->
        <div v-if="isAdmin" class="space-y-1 pt-2 border-t border-border/30">
          <div v-if="isSidebarOpen" class="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
            Administración
          </div>
          <div v-else class="w-6 mx-auto my-1 border-t border-border/40"></div>

          <NuxtLink to="/taskman/admin/bazar" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Bazar' : ''" active-class="bg-primary/15 text-primary font-medium">
            <Store class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap truncate">Bazar</span>
          </NuxtLink>

          <NuxtLink to="/taskman/admin/pedidos" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Pedidos Brandy' : ''" active-class="bg-primary/15 text-primary font-medium">
            <Package class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap truncate">Pedidos Brandy</span>
          </NuxtLink>

          <NuxtLink to="/taskman/admin/filamentos" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Filamentos' : ''" active-class="bg-primary/15 text-primary font-medium">
            <Palette class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap truncate">Filamentos</span>
          </NuxtLink>

          <NuxtLink to="/taskman/admin/ttlock" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Chapa' : ''" active-class="bg-primary/15 text-primary font-medium">
            <Lock class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap truncate">Chapa</span>
          </NuxtLink>

          <NuxtLink to="/taskman/admin/armario" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Armario' : ''" active-class="bg-primary/15 text-primary font-medium">
            <Shirt class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap truncate">Armario</span>
          </NuxtLink>

          <NuxtLink to="/taskman/impresion-3d" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Calculadora 3D' : ''" active-class="bg-primary/15 text-primary font-medium">
            <Printer class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap truncate">Calculadora 3D</span>
          </NuxtLink>

          <NuxtLink to="/taskman/admin/audit" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Auditoría' : ''" active-class="bg-primary/15 text-primary font-medium">
            <ShieldAlert class="w-5 h-5 shrink-0" />
            <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap truncate">Auditoría</span>
          </NuxtLink>
        </div>
      </div>

      <!-- Footer fijo: User / Actions -->
      <div class="p-2.5 lg:p-3 shrink-0 border-t border-border/40 bg-card/40 flex flex-col gap-1">
        <button @click="openProfile" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-secondary transition-all cursor-pointer text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? displayName : 'Editar perfil'">
          <div class="w-6 h-6 shrink-0 rounded-full bg-gradient-to-tr from-primary to-orange-400 text-primary-foreground flex items-center justify-center text-[10px] font-bold uppercase shadow-xs">
            {{ displayName.slice(0,1) }}
          </div>
          <span v-if="isSidebarOpen" class="flex items-center justify-between gap-2 flex-1 min-w-0">
            <span class="font-medium whitespace-nowrap truncate">{{ displayName }}</span>
            <span
              class="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border shrink-0"
              :class="isAdmin ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25' : isPremium ? 'bg-primary/15 text-primary border-primary/25' : 'bg-secondary text-muted-foreground border-border/50'"
            >
              {{ isAdmin ? 'Admin' : isPremium ? 'Pro' : 'Free' }}
            </span>
          </span>
        </button>
        <button @click="toggleTheme($event)" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-secondary transition-all cursor-pointer text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Tema' : ''">
          <Moon v-if="colorMode.value === 'dark'" class="w-5 h-5 shrink-0" />
          <Sun v-else class="w-5 h-5 shrink-0" />
          <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap">Tema</span>
        </button>
        <button @click="handleLogout" class="w-full flex items-center gap-3 p-2.5 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all cursor-pointer text-sm" :class="!isSidebarOpen ? 'justify-center px-0' : ''" :title="!isSidebarOpen ? 'Salir' : ''">
          <svg xmlns="http://www.w3.org/2000/svg" class="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
          <span v-if="isSidebarOpen" class="font-medium whitespace-nowrap">Salir</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col h-full min-h-0 overflow-hidden relative mb-16 md:mb-0">
      <!-- Topbar movil -->
      <header class="md:hidden h-14 border-b border-border/40 flex items-center justify-between px-4 bg-background/80 backdrop-blur-md z-10 sticky top-0 shrink-0">
        <NuxtLink to="/taskman" class="font-serif text-lg font-bold flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-orange-400 flex items-center justify-center shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1-1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          </div>
          <span>TaskMan</span>
        </NuxtLink>
        <div class="flex items-center gap-1.5">
          <button v-if="isPremium" @click="showPalette = true" class="p-2 text-muted-foreground hover:text-foreground rounded-lg transition-colors" title="Buscar (Ctrl+K)" aria-label="Buscar">
            <Search class="w-5 h-5" />
          </button>
          <NotificationBell popoverClass="fixed top-14 right-4 z-[100] shadow-2xl" />
          <button @click="toggleTheme($event)" class="p-2 text-muted-foreground hover:text-foreground rounded-lg transition-colors" title="Cambiar tema">
            <Moon v-if="colorMode.value === 'dark'" class="w-5 h-5" />
            <Sun v-else class="w-5 h-5" />
          </button>
          <button @click="openProfile" class="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-orange-400 text-primary-foreground flex items-center justify-center text-xs font-bold uppercase ml-1 shadow-sm" title="Tu perfil">
            {{ displayName.slice(0,1) }}
          </button>
        </div>
      </header>

      <!-- Page Content -->
      <div class="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth pb-24 md:pb-8 min-h-0">
        <slot />
      </div>
    </main>

    <!-- Modal: Perfil (nombre) -->
    <div v-if="showProfile" class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" @click.self="showProfile = false">
      <div class="bg-card border border-primary/20 rounded-3xl p-6 w-full max-w-md shadow-2xl">
        <h2 class="text-2xl font-bold mb-2">Tu perfil</h2>
        <p class="text-sm text-muted-foreground mb-4">Este es el nombre con el que la app te saluda ("Hola, {{ displayName }}").</p>
        <form @submit.prevent="submitProfile" class="space-y-4">
          <div>
            <label class="block text-sm font-medium mb-1">Nombre</label>
            <input v-model="profileName" type="text" maxlength="80" placeholder="Ej. Paulo" class="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 focus:outline-none" autofocus />
            <p class="text-xs text-muted-foreground mt-1">Solo tu primer nombre está bien. Máx 80 caracteres.</p>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Correo</label>
            <input :value="authStore.user?.email" type="text" disabled class="w-full bg-secondary/40 border border-border rounded-xl px-4 py-2 text-muted-foreground" />
          </div>
          <div class="flex justify-end gap-3 mt-6">
            <button type="button" @click="showProfile = false" class="px-4 py-2 text-muted-foreground hover:bg-secondary rounded-xl transition-colors">Cancelar</button>
            <button type="submit" :disabled="profileSaving" class="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold shadow-lg hover:opacity-90 disabled:opacity-50 transition-opacity">
              {{ profileSaving ? 'Guardando…' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Bottom Navigation Bar for Mobile -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-card/95 backdrop-blur-xl border-t border-border/40 flex items-center justify-around z-40 pb-[env(safe-area-inset-bottom)] px-2 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
      <NuxtLink v-for="item in mobileNav" :key="item.path" :to="item.path"
        class="flex flex-col items-center justify-center w-full h-full text-muted-foreground transition-colors"
        active-class="text-primary font-medium"
      >
        <div class="p-1 rounded-full transition-all" :class="{'bg-primary/10 text-primary': $route.path === item.path || ($route.path.startsWith(item.path) && item.path !== '/taskman')}">
          <component :is="item.icon" class="w-5 h-5" />
        </div>
        <span class="text-[10px] mt-0.5 truncate max-w-full px-1" :class="{'text-primary font-bold': $route.path === item.path || ($route.path.startsWith(item.path) && item.path !== '/taskman')}">{{ item.name }}</span>
      </NuxtLink>
      <!-- Botón Más -->
      <button 
        @click="showMobileMenu = !showMobileMenu" 
        class="flex flex-col items-center justify-center w-full h-full text-muted-foreground transition-colors"
        :class="{'text-primary': isMoreActive || showMobileMenu}"
      >
        <div class="p-1 rounded-full transition-all" :class="{'bg-primary/10 text-primary': isMoreActive || showMobileMenu}">
          <MoreHorizontal class="w-5 h-5" />
        </div>
        <span class="text-[10px] mt-0.5 truncate max-w-full px-1" :class="{'text-primary font-bold': isMoreActive || showMobileMenu}">Más</span>
      </button>
    </nav>

    <!-- Sheet / Modal Menú "Más" Móvil -->
    <div v-if="showMobileMenu" class="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" @click.self="showMobileMenu = false">
      <div class="bg-card border-t border-border/50 rounded-t-3xl p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
        <!-- Handle bar -->
        <div class="w-12 h-1 bg-muted-foreground/30 rounded-full mx-auto -mt-2 mb-1"></div>
        
        <div class="flex items-center justify-between pb-3 border-b border-border/40">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-orange-400 text-primary-foreground flex items-center justify-center font-bold text-sm uppercase shadow-sm">
              {{ displayName.slice(0,1) }}
            </div>
            <div>
              <p class="font-bold text-foreground text-sm">Hola, {{ displayName }}</p>
              <p class="text-xs text-muted-foreground">{{ authStore.user?.email }}</p>
            </div>
          </div>
          <button @click="showMobileMenu = false" class="p-2 text-muted-foreground hover:bg-secondary rounded-full">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Secciones adicionales -->
        <div class="space-y-1">
          <p class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-3 mb-1">Módulos</p>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/wallet" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <TrendingUp class="w-5 h-5 text-emerald-500" />
            <span>Wallet & Finanzas</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/garage" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Car class="w-5 h-5 text-blue-500" />
            <span>Garage</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/briefing" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Sunrise class="w-5 h-5 text-amber-500" />
            <span>Briefing Matutino</span>
          </NuxtLink>
          <NuxtLink v-if="isPremium" @click="showMobileMenu = false" to="/taskman/reports" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <BarChart3 class="w-5 h-5 text-primary" />
            <span>Reportes</span>
          </NuxtLink>
          <NuxtLink v-if="isPremium" @click="showMobileMenu = false" to="/taskman/life" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Compass class="w-5 h-5 text-emerald-500" />
            <span>Mi Vida</span>
          </NuxtLink>
          <NuxtLink v-if="isPremium" @click="showMobileMenu = false" to="/taskman/vault" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <FolderLock class="w-5 h-5 text-amber-500" />
            <span>Bóveda</span>
          </NuxtLink>
        </div>

        <div v-if="isAdmin" class="space-y-1 pt-2 border-t border-border/40">
          <p class="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-3 mb-1">Administración</p>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/admin/armario" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Shirt class="w-5 h-5 text-primary" />
            <span>Armario</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/impresion-3d" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Printer class="w-5 h-5 text-primary" />
            <span>Calculadora 3D</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/admin/pedidos" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Package class="w-5 h-5 text-primary" />
            <span>Pedidos Brandy</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/admin/filamentos" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Palette class="w-5 h-5 text-primary" />
            <span>Filamentos</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/admin/bazar" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Store class="w-5 h-5 text-primary" />
            <span>Bazar</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/admin/ttlock" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <Lock class="w-5 h-5 text-primary" />
            <span>Chapa TTLock</span>
          </NuxtLink>
          <NuxtLink @click="showMobileMenu = false" to="/taskman/admin/audit" class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-foreground text-sm font-medium transition-colors" active-class="bg-primary/10 text-primary font-bold">
            <ShieldAlert class="w-5 h-5 text-primary" />
            <span>Auditoría</span>
          </NuxtLink>
        </div>

        <!-- Acciones rápidas -->
        <div class="pt-2 border-t border-border/40 grid grid-cols-2 gap-2">
          <button @click="openProfile(); showMobileMenu = false" class="flex items-center justify-center gap-2 p-3 bg-secondary rounded-xl text-sm font-medium hover:bg-secondary/80 transition-colors">
            <User class="w-4 h-4" />
            <span>Perfil</span>
          </button>
          <button @click="toggleTheme($event)" class="flex items-center justify-center gap-2 p-3 bg-secondary rounded-xl text-sm font-medium hover:bg-secondary/80 transition-colors">
            <Moon v-if="colorMode.value === 'dark'" class="w-4 h-4" />
            <Sun v-else class="w-4 h-4" />
            <span>{{ colorMode.value === 'dark' ? 'Modo Claro' : 'Modo Oscuro' }}</span>
          </button>
        </div>

        <button @click="handleLogout(); showMobileMenu = false" class="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-bold hover:bg-destructive hover:text-destructive-foreground transition-colors">
          <LogOut class="w-4 h-4" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>

    <CommandPalette v-if="isPremium" v-model:open="showPalette" @toggle-theme="toggleTheme()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  LayoutDashboard,
  CheckSquare,
  TrendingUp,
  Car,
  Target,
  Activity,
  Printer,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  Sunrise,
  ShieldAlert,
  Lock,
  Package,
  Palette,
  MoreHorizontal,
  User,
  Store,
  Shirt,
  BarChart3,
  Compass,
  FolderLock
} from 'lucide-vue-next'
import { useAuthStore } from '~/stores/auth'
import { useConfirmStore } from '~/stores/confirm'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const colorMode = useColorMode()

const isSidebarOpen = ref(true)
const showMobileMenu = ref(false)
const showPalette = ref(false)

const isAdmin = computed(() => authStore.isAdmin)
const isPremium = computed(() => authStore.isPremium)

const toggleTheme = (event?: MouseEvent) => {
  const next = colorMode.value === 'dark' ? 'light' : 'dark'
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    colorMode.preference = next
    return
  }

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const doc = document as any
  if (!doc.startViewTransition || prefersReduced) {
    colorMode.preference = next
    return
  }

  const x = event?.clientX ?? window.innerWidth / 2
  const y = event?.clientY ?? 0
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const transition = doc.startViewTransition(() => {
    colorMode.preference = next
  })

  transition.ready.then(() => {
    const clipPath = [
      `circle(0px at ${x}px ${y}px)`,
      `circle(${endRadius}px at ${x}px ${y}px)`
    ]
    const isGoingDark = next === 'dark'
    document.documentElement.animate(
      { clipPath: isGoingDark ? clipPath : [...clipPath].reverse() },
      {
        duration: 420,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pseudoElement: isGoingDark ? '::view-transition-new(root)' : '::view-transition-old(root)'
      }
    )
  }).catch(() => {})
}

const nav = computed(() => {
  const items = [
    { name: 'Dashboard', path: '/taskman', icon: LayoutDashboard },
    { name: 'Briefing', path: '/taskman/briefing', icon: Sunrise },
    { name: 'Actividades', path: '/taskman/activities', icon: CheckSquare },
    { name: 'Proyectos', path: '/taskman/projects', icon: Target },
    { name: 'Hábitos', path: '/taskman/habits', icon: Activity },
  ]
  if (isPremium.value) {
    items.push(
      { name: 'Reportes', path: '/taskman/reports', icon: BarChart3 },
      { name: 'Mi Vida', path: '/taskman/life', icon: Compass },
      { name: 'Bóveda', path: '/taskman/vault', icon: FolderLock },
    )
  }
  items.push(
    { name: 'Wallet', path: '/taskman/wallet', icon: TrendingUp },
    { name: 'Garage', path: '/taskman/garage', icon: Car },
  )
  return items
})

const mobileNav = [
  { name: 'Inicio', path: '/taskman', icon: LayoutDashboard },
  { name: 'Tareas', path: '/taskman/activities', icon: CheckSquare },
  { name: 'Proyectos', path: '/taskman/projects', icon: Target },
  { name: 'Hábitos', path: '/taskman/habits', icon: Activity },
]

const isMoreActive = computed(() => {
  const morePaths = [
    '/taskman/wallet',
    '/taskman/garage',
    '/taskman/briefing',
    '/taskman/reports',
    '/taskman/life',
    '/taskman/vault',
    '/taskman/impresion-3d',
    '/taskman/admin'
  ]
  return morePaths.some(p => route.path.startsWith(p))
})

const handleLogoutEvent = () => {
  router.push('/login')
}

const handleKeydown = (e: KeyboardEvent) => {
  if (isPremium.value && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    showPalette.value = !showPalette.value
    return
  }
  if (e.key === 'Escape') {
    if (showPalette.value) showPalette.value = false
    if (showProfile.value) showProfile.value = false
    if (showMobileMenu.value) showMobileMenu.value = false
  }
}

import { registerPushNotifications } from '~/utils/push'
import { watch } from 'vue'

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('auth:logout', handleLogoutEvent)
    window.addEventListener('keydown', handleKeydown)
    
    const savedSidebar = localStorage.getItem('taskman_sidebar_open')
    if (savedSidebar !== null) {
      isSidebarOpen.value = savedSidebar === 'true'
    }

    // Solo registramos si el usuario está autenticado
    if (authStore.isAuthenticated) {
      registerPushNotifications()
    }
  }
})

watch(isSidebarOpen, (val) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('taskman_sidebar_open', String(val))
  }
})

watch(() => authStore.isAuthenticated, (isAuth) => {
  if (typeof window !== 'undefined' && isAuth) {
    registerPushNotifications()
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('auth:logout', handleLogoutEvent)
    window.removeEventListener('keydown', handleKeydown)
  }
})

const handleLogout = async () => {
  const confirmStore = useConfirmStore()
  if (await confirmStore.ask({
    title: 'Cerrar sesión',
    message: '¿Estás seguro de que deseas salir de TaskMan?',
    confirmLabel: 'Cerrar sesión',
    destructive: true
  })) {
    authStore.logout()
    router.push('/login')
  }
}

// Perfil: nombre real editable (antes caía al prefijo del email).
const displayName = computed(() => {
  const raw = (authStore.user?.name || '').trim()
  if (raw) return raw.split(/\s+/)[0]
  return 'Amig@' // ponytail: placeholder claro; empuja al usuario a setear su nombre en el modal
})

const showProfile = ref(false)
const profileName = ref('')
const profileSaving = ref(false)

function openProfile() {
  profileName.value = (authStore.user?.name || '').trim()
  showProfile.value = true
}

async function submitProfile() {
  profileSaving.value = true
  const ok = await authStore.updateProfile({ name: profileName.value.trim() || null })
  profileSaving.value = false
  if (ok) showProfile.value = false
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: theme('colors.border / 50%');
  border-radius: 20px;
}
</style>
