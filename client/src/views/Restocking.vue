<template>
  <div>
    <div class="page-header">
      <h2>{{ t('restocking.title') }}</h2>
      <p>{{ t('restocking.description') }}</p>
    </div>

    <div class="controls-card card">
      <div class="controls-row">
        <div class="control-group">
          <label class="control-label">{{ t('restocking.budgetLabel') }}</label>
          <input
            v-model.number="budgetInput"
            type="number"
            class="control-input"
            :placeholder="t('restocking.budgetPlaceholder')"
            min="0"
            step="1000"
          />
        </div>

        <div class="control-group">
          <label class="control-label">{{ t('restocking.windowLabel') }}</label>
          <div class="window-buttons">
            <button
              v-for="w in [30, 60, 90]"
              :key="w"
              class="window-btn"
              :class="{ active: selectedWindow === w }"
              @click="selectedWindow = w"
            >
              {{ t('restocking.window' + w) }}
            </button>
          </div>
        </div>

        <button class="btn-primary" @click="loadRecommendations">
          {{ t('restocking.calculate') }}
        </button>
      </div>
      <div class="assumptions-note">{{ t('restocking.assumptions') }}</div>
    </div>

    <div v-if="loading" class="loading">{{ t('common.loading') }}</div>
    <div v-else-if="error" class="error">{{ error }}</div>

    <template v-else-if="hasLoaded">
      <div class="stats-grid">
        <div class="stat-card info">
          <div class="stat-label">{{ t('restocking.itemsToRestock') }}</div>
          <div class="stat-value">{{ recommendations.length }}</div>
        </div>
        <div class="stat-card" :class="budgetExceeded ? 'danger' : 'success'">
          <div class="stat-label">{{ t('restocking.totalOrderCost') }}</div>
          <div class="stat-value">{{ currencySymbol }}{{ totalOrderCost.toLocaleString('en-US', { maximumFractionDigits: 0 }) }}</div>
        </div>
        <div v-if="budgetInput" class="stat-card" :class="budgetExceeded ? 'danger' : 'success'">
          <div class="stat-label">{{ budgetExceeded ? t('restocking.overBudget') : t('restocking.budgetRemaining') }}</div>
          <div class="stat-value">{{ currencySymbol }}{{ Math.abs(budgetRemaining).toLocaleString('en-US', { maximumFractionDigits: 0 }) }}</div>
        </div>
        <div class="stat-card danger">
          <div class="stat-label">{{ t('restocking.itemsAtRisk') }}</div>
          <div class="stat-value">{{ criticalCount }}</div>
        </div>
      </div>

      <div v-if="recommendations.length === 0" class="card">
        <p class="no-data-msg">{{ t('restocking.noRecommendations') }}</p>
      </div>

      <div v-else class="card">
        <div class="card-header">
          <span class="card-title">{{ t('restocking.title') }}</span>
          <span class="item-count">{{ recommendations.length }} {{ t('common.items') }}</span>
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>{{ t('restocking.table.urgency') }}</th>
                <th>{{ t('restocking.table.sku') }}</th>
                <th>{{ t('restocking.table.itemName') }}</th>
                <th>{{ t('restocking.table.category') }}</th>
                <th>{{ t('restocking.table.warehouse') }}</th>
                <th class="num">{{ t('restocking.table.onHand') }}</th>
                <th class="num">{{ t('restocking.table.avgDailyDemand') }}</th>
                <th class="num">{{ t('restocking.table.daysRemaining') }}</th>
                <th class="num">{{ t('restocking.table.orderQty') }}</th>
                <th class="num">{{ t('restocking.table.unitCost') }}</th>
                <th class="num">{{ t('restocking.table.orderCost') }}</th>
                <th class="num">{{ t('restocking.table.runningTotal') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in recommendations"
                :key="item.item_id"
                :class="{ 'over-budget-row': !item.within_budget }"
              >
                <td>
                  <span class="badge" :class="urgencyClass(item.urgency)">
                    {{ t('restocking.urgency.' + item.urgency) }}
                  </span>
                </td>
                <td class="sku-cell">{{ item.sku }}</td>
                <td>{{ translateProductName(item.item_name) }}</td>
                <td>{{ item.category }}</td>
                <td>{{ translateWarehouse(item.warehouse) }}</td>
                <td class="num">{{ item.quantity_on_hand }}</td>
                <td class="num">{{ item.avg_daily_demand }}</td>
                <td class="num" :class="daysRemainingClass(item.days_remaining)">
                  {{ item.days_remaining }}
                </td>
                <td class="num">{{ item.order_quantity }}</td>
                <td class="num">{{ currencySymbol }}{{ item.unit_cost.toFixed(2) }}</td>
                <td class="num cost-cell">{{ currencySymbol }}{{ item.order_cost.toLocaleString('en-US', { maximumFractionDigits: 0 }) }}</td>
                <td class="num" :class="{ 'over-budget-total': !item.within_budget }">
                  {{ currencySymbol }}{{ item.running_total.toLocaleString('en-US', { maximumFractionDigits: 0 }) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { api } from '../api'
import { useI18n } from '../composables/useI18n'
import { useFilters } from '../composables/useFilters'

export default {
  name: 'Restocking',
  setup() {
    const { t, currentCurrency, translateProductName, translateWarehouse } = useI18n()
    const { getCurrentFilters } = useFilters()

    const loading = ref(false)
    const error = ref(null)
    const hasLoaded = ref(false)
    const recommendations = ref([])
    const budgetInput = ref(null)
    const selectedWindow = ref(30)

    const currencySymbol = computed(() => currentCurrency.value === 'JPY' ? '¥' : '$')

    const totalOrderCost = computed(() => {
      if (recommendations.value.length === 0) return 0
      return recommendations.value.reduce((sum, item) => sum + item.order_cost, 0)
    })

    const budgetRemaining = computed(() => {
      if (!budgetInput.value) return 0
      return budgetInput.value - totalOrderCost.value
    })

    const budgetExceeded = computed(() => {
      return budgetInput.value > 0 && totalOrderCost.value > budgetInput.value
    })

    const criticalCount = computed(() => {
      return recommendations.value.filter(r => r.urgency === 'critical').length
    })

    const loadRecommendations = async () => {
      try {
        loading.value = true
        error.value = null
        const filters = getCurrentFilters()
        recommendations.value = await api.getRestockingRecommendations(
          budgetInput.value || null,
          selectedWindow.value,
          filters
        )
        hasLoaded.value = true
      } catch (err) {
        error.value = t('common.error') + ': ' + (err.message || 'Failed to load recommendations')
        console.error('Restocking load error:', err)
      } finally {
        loading.value = false
      }
    }

    const urgencyClass = (urgency) => {
      if (urgency === 'critical') return 'danger'
      if (urgency === 'warning') return 'warning'
      return 'info'
    }

    const daysRemainingClass = (days) => {
      if (days <= 14) return 'text-danger'
      if (days <= 21) return 'text-warning'
      return ''
    }

    onMounted(loadRecommendations)

    return {
      t,
      translateProductName,
      translateWarehouse,
      currencySymbol,
      loading,
      error,
      hasLoaded,
      recommendations,
      budgetInput,
      selectedWindow,
      totalOrderCost,
      budgetRemaining,
      budgetExceeded,
      criticalCount,
      loadRecommendations,
      urgencyClass,
      daysRemainingClass
    }
  }
}
</script>

<style scoped>
.controls-card {
  margin-bottom: 1.5rem;
}

.controls-row {
  display: flex;
  align-items: flex-end;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.control-label {
  font-size: 0.813rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
}

.control-input {
  padding: 0.625rem 0.875rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.938rem;
  color: #0f172a;
  font-family: inherit;
  width: 200px;
  outline: none;
  transition: border-color 0.15s ease;
}

.control-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.window-buttons {
  display: flex;
  gap: 0.375rem;
}

.window-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #64748b;
  background: white;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.window-btn:hover {
  border-color: #3b82f6;
  color: #2563eb;
}

.window-btn.active {
  background: #2563eb;
  border-color: #2563eb;
  color: white;
}

.btn-primary {
  padding: 0.625rem 1.5rem;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.938rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease;
  font-family: inherit;
  align-self: flex-end;
}

.btn-primary:hover {
  background: #1d4ed8;
}

.assumptions-note {
  margin-top: 1rem;
  font-size: 0.8rem;
  color: #94a3b8;
  font-style: italic;
}

.item-count {
  font-size: 0.875rem;
  color: #64748b;
}

.sku-cell {
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 0.813rem;
  color: #2563eb;
}

.num {
  text-align: right;
}

.cost-cell {
  font-weight: 600;
  color: #0f172a;
}

.text-danger {
  color: #dc2626;
  font-weight: 600;
}

.text-warning {
  color: #d97706;
  font-weight: 600;
}

.over-budget-row {
  opacity: 0.45;
  background: #fef2f2;
}

.over-budget-total {
  color: #dc2626;
  font-weight: 700;
}

.no-data-msg {
  padding: 2rem;
  text-align: center;
  color: #64748b;
  font-size: 0.938rem;
}
</style>
